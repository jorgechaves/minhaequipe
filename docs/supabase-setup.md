# Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env` and fill `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_MAPS_API_KEY`, and `APP_URL`.
3. Apply `supabase/migrations/001_initial_schema.sql`.
4. Create the first Auth user in Supabase.
5. Insert the first Administrator profile using `supabase/seed.sql` after replacing the Auth user id, e-mail, and CPF.
6. Configure Supabase Auth magic-link redirect URLs:
   - Local: `http://localhost:4174/#/app`
   - Production: `<APP_URL>/#/app`
7. Confirm that Storage bucket `checkin-photos` is private.
8. Restrict the Google Maps browser key by allowed HTTP referrers.

The app starts in demo mode when Supabase variables are not configured. Demo data is stored in browser `localStorage` and is not production data.

Never place `SUPABASE_SERVICE_ROLE_KEY` or the database password in `public/env.js`; those values are server-only secrets.
