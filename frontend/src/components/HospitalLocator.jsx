
import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import './HospitalLocator.css'

const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000') + '/api/hospitals/nearby/'

function HospitalLocator({ token }) {
  const [location, setLocation] = useState(null)
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const findHospitals = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }

    setLoading(true)
    setError('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        })
      },
      () => {
        setLoading(false)
        setError('Please allow location access to find nearby hospitals.')
      }
    )
  }

  useEffect(() => {
    if (!location || !token) return

    const fetchHospitals = async () => {
      setLoading(true)
      setError('')

      try {
        const params = new URLSearchParams({
          latitude: location.latitude,
          longitude: location.longitude,
          radius: 5000
        })

        const response = await fetch(`${API_URL}?${params}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? 'Your session has expired. Please log in again.'
              : 'Unable to retrieve nearby hospitals.'
          )
        }

        const data = await response.json()
        setHospitals(data.hospitals || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchHospitals()
  }, [location, token])

  return (
    <section className="hospital-locator">
      <div className="hospital-header">
        <div>
          <h2>Find Nearby Hospitals</h2>
          <p>Discover healthcare facilities near your location.</p>
        </div>

        <button onClick={findHospitals} disabled={loading || !token}>
          {loading ? 'Searching...' : 'Find Hospitals Near Me'}
        </button>
      </div>

      {!token && (
        <p className="hospital-error">
          Please log in to use the hospital locator.
        </p>
      )}

      {error && <p className="hospital-error">{error}</p>}

      {hospitals.length > 0 && (
        <p className="hospital-count">
          Found {hospitals.length} hospitals within 5 km.
        </p>
      )}

      {location && (
        <MapContainer
          center={[location.latitude, location.longitude]}
          zoom={14}
          scrollWheelZoom
          className="hospital-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {hospitals.map((hospital) => (
            <Marker
              key={`${hospital.id}`}
              position={[hospital.latitude, hospital.longitude]}
            >
              <Popup>
                <strong>{hospital.name}</strong>
                <br />
                {hospital.address || 'Address unavailable'}
                <br />
                {hospital.phone && (
                  <>
                    Phone: {hospital.phone}
                    <br />
                  </>
                )}
                <a
                  href={hospital.map_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  View on OpenStreetMap
                </a>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )}
    </section>
  )
}

export default HospitalLocator
