# chAIld-care – AI-Powered Maternal & Baby-Care Platform

A full-stack maternal and baby-care platform combining pregnancy tracking, baby-care information, reminders, hospital discovery, and AI-powered conversational support.

## Features

- User registration, login, and JWT authentication.
- Pregnancy progress dashboard.
- Baby profile and care dashboard.
- Personalized daily baby messages.
- AI Ammamma chatbot powered by Google Gemini.
- Conversation history and profile-based chatbot context.
- Reminder management with Celery background processing.
- Hospital locator with interactive maps.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Maps | Leaflet, React Leaflet |
| Backend | Python, Django, Django REST Framework |
| Authentication | JWT |
| Database | PostgreSQL |
| AI | Google Gemini API |
| Background Tasks | Celery, Celery Beat, Redis |
| Static Files | WhiteNoise |
| Server | Gunicorn |
| Deployment Preparation | Docker, Docker Compose |

## Architecture

```text
React Frontend
      |
      v
Django REST API
      |
      +---- PostgreSQL
      +---- Gemini API
      +---- Redis
                |
                +---- Celery Worker
                +---- Celery Beat
```

## Project Structure

```text
chAIld-care/
├── backend/
│   ├── accounts/
│   ├── babycare/
│   ├── chatbot/
│   ├── config/
│   ├── daily_messages/
│   ├── hospitals/
│   ├── pregnancy/
│   ├── reminders/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

- Docker Desktop with Docker Compose
- Google Gemini API key

## Local Setup

1. Clone the repository:

```bash
git clone https://github.com/Susanna-Sherin/chAIld-care.git
cd chAIld-care
```

2. Create `backend/.env`:

```env
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,backend
GEMINI_API_KEY=your-gemini-api-key
DB_NAME=childcare_db
DB_USER=postgres
DB_PASSWORD=your-database-password
DB_HOST=db
DB_PORT=5432
REDIS_URL=redis://redis:6379/0
```

3. Create `backend/postgres.env`:

```env
POSTGRES_DB=childcare_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your-database-password
```

Use matching database credentials in both files. Keep environment files private and never commit them.

4. Start the application:

```bash
docker compose up --build -d
```

5. Open the application:

| Service | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Django Admin | http://localhost:8000/admin/ |

## API Route Groups

| Module | API Prefix |
|---|---|
| Accounts | `/api/accounts/` |
| Pregnancy | `/api/pregnancy/` |
| Baby Care | `/api/babycare/` |
| Daily Messages | `/api/daily-messages/` |
| Chatbot | `/api/chatbot/` |
| Hospitals | `/api/hospitals/` |
| Reminders | `/api/reminders/` |

## Run Backend Tests

```bash
docker compose exec backend python manage.py test
```

## Production Considerations

Configure production environment variables, database, Redis, frontend API URL, CORS and CSRF origins, and separate background worker and scheduler services before deployment.

## Medical Disclaimer

AI-generated information is for general educational support and does not replace professional medical advice, diagnosis, or treatment. Consult qualified healthcare professionals for medical concerns.

## License

No open-source license has been specified yet.
