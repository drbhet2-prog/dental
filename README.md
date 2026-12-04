# Smart Dental Clinic Management & AI Appointment Booking System

A production-ready Dental Clinic Management System built with **Next.js (App Router)**, **TypeScript**, **PostgreSQL**, **Prisma ORM**, **Auth.js**, **Tailwind CSS**, **Recharts**, and **OpenRouter AI** (Arabic & English bilingual receptionist with server-side tool calling).

## Features

- **Bilingual (Arabic RTL / English LTR)** public website, online booking flow, and floating AI receptionist.
- **OpenRouter AI Assistant** with strict Zod-validated server-side tools (`get_clinic_services`, `get_dentists`, `get_available_slots`, `search_patient`, `create_patient`, `book_appointment`, `get_patient_appointments`, `reschedule_appointment`, `cancel_appointment`).
- **Concurrency-Safe Booking** using Prisma `Serializable` transactions to prevent double booking.
- **Admin Dashboard** with KPIs, Recharts analytics, appointment management, and CSV export.
- **Timezone Consistency**: Stored in UTC, displayed in `Asia/Riyadh`.

## Quick Start

1. **Configure Environment Variables**:
   ```bash
   cp .env.example .env
   ```
   Set `DATABASE_URL`, `AUTH_SECRET`, `OPENROUTER_API_KEY`, and `OPENROUTER_MODEL`.

2. **Start PostgreSQL** (using Docker Compose):
   ```bash
   docker compose up -d
   ```

3. **Run Prisma Migrations & Seed**:
   ```bash
   npm run db:migrate   # applies prisma/migrations
   npm run db:seed      # clinic settings, staff, dentists, services, hours, demo patients
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

5. **Voice receptionist (optional)** — LiveKit + Gemini Live audio:
   Add `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` and `GOOGLE_API_KEY` (Google AI Studio) to `.env`, then run the agent worker next to the web server:
   ```bash
   npm run agent:dev
   ```
   Optional: `GEMINI_LIVE_MODEL`, `GEMINI_LIVE_VOICE` (default `Aoede`), `LIVEKIT_AGENT_NAME`.
   The chat widget's voice button calls `/api/livekit/token`, which creates a private room and dispatches the agent into it. The agent uses the same database tools as the text assistant.

6. **Run Tests**:
   ```bash
   npx vitest run
   ```

## Default Seeded Staff Credentials
- **Super Admin**: `admin@smartdental.sa` / `Admin@123`
- **Receptionist**: `reception@smartdental.sa` / `Reception@123`
- **Dentist**: `dr.khalid@smartdental.sa` / `Dentist@123`
