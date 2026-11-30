
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone

from .models import Reminder
from .tasks import process_due_reminders


User = get_user_model()


class ReminderTaskTests(TestCase):

    def setUp(self):
        self.mother = User.objects.create_user(
            username='reminder_test_mother',
            password='TestPassword123!'
        )

    def create_reminder(self, **kwargs):
        defaults = {
            'mother': self.mother,
            'title': 'Pregnancy checkup',
            'category': 'PREGNANCY',
            'scheduled_at': timezone.now() - timedelta(minutes=5),
        }
        defaults.update(kwargs)
        return Reminder.objects.create(**defaults)

    def test_due_reminder_is_processed(self):
        reminder = self.create_reminder()

        count = process_due_reminders()

        reminder.refresh_from_db()

        self.assertEqual(count, 1)
        self.assertTrue(reminder.notification_sent)

    def test_completed_reminder_is_not_processed(self):
        reminder = self.create_reminder(is_completed=True)

        count = process_due_reminders()

        reminder.refresh_from_db()

        self.assertEqual(count, 0)
        self.assertFalse(reminder.notification_sent)

    def test_future_reminder_is_not_processed(self):
        reminder = self.create_reminder(
            scheduled_at=timezone.now() + timedelta(hours=1)
        )

        count = process_due_reminders()

        reminder.refresh_from_db()

        self.assertEqual(count, 0)
        self.assertFalse(reminder.notification_sent)

from rest_framework.test import APIClient
from rest_framework import status


class ReminderAPITests(TestCase):

    def setUp(self):
        self.mother1 = User.objects.create_user(
            username='api_mother1',
            password='TestPassword123!'
        )

        self.mother2 = User.objects.create_user(
            username='api_mother2',
            password='TestPassword123!'
        )

        self.client = APIClient()

        self.reminder = Reminder.objects.create(
            mother=self.mother1,
            title='Doctor appointment',
            category='PREGNANCY',
            scheduled_at=timezone.now() + timedelta(hours=1)
        )

    def test_authenticated_user_can_list_reminders(self):
        self.client.force_authenticate(user=self.mother1)

        response = self.client.get('/api/reminders/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_user_cannot_view_another_users_reminder(self):
        self.client.force_authenticate(user=self.mother2)

        response = self.client.get(
            f'/api/reminders/{self.reminder.id}/'
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_authenticated_user_can_create_reminder(self):
        self.client.force_authenticate(user=self.mother1)

        response = self.client.post(
            '/api/reminders/',
            {
                'title': 'Take vitamins',
                'description': 'Daily vitamins',
                'category': 'PREGNANCY',
                'scheduled_at': (
                    timezone.now() + timedelta(hours=2)
                ).isoformat(),
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            Reminder.objects.filter(mother=self.mother1).count(),
            2
        )

    def test_unauthenticated_user_cannot_list_reminders(self):
        response = self.client.get('/api/reminders/')

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_authenticated_user_can_update_reminder(self):
        self.client.force_authenticate(user=self.mother1)

        response = self.client.patch(
            f'/api/reminders/{self.reminder.id}/',
            {'title': 'Updated doctor appointment'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.reminder.refresh_from_db()
        self.assertEqual(
            self.reminder.title,
            'Updated doctor appointment'
        )

    def test_authenticated_user_can_delete_reminder(self):
        self.client.force_authenticate(user=self.mother1)

        response = self.client.delete(
            f'/api/reminders/{self.reminder.id}/'
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(
            Reminder.objects.filter(id=self.reminder.id).exists()
        )