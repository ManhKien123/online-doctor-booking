# API Reference

## Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

## Doctor
- `GET /api/doctors?specialty=&name=&date=&page=&limit=`
- `GET /api/doctors/:id`

## Schedule
- `GET /api/schedules/available-slots?doctorId=&date=`
- `POST /api/schedules`

## Appointment
- `GET /api/appointments?page=&limit=&status=`
- `POST /api/appointments`
- `POST /api/appointments/:id/cancel`
- `POST /api/appointments/:id/complete`

## Payment
- `POST /api/payments/appointments/:appointmentId/create`
- `POST /api/payments/:paymentId/mock-callback?status=success|fail`
- `POST /api/payments/appointments/:appointmentId/pay-at-clinic`
- `POST /api/payments/appointments/:appointmentId/retry`

## Admin
- `GET /api/admin/dashboard`

