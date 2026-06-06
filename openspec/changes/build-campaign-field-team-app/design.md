## Context

The project is starting from an OpenSpec-only repository. The MVP is a responsive web application for campaign field operations: collaborators use mobile devices to authenticate, check in, and check out at pre-registered team locations; administrators, coordinators, and observers use a portal to manage data and monitor current presence on a Google Maps view.

The planned backend platform is Supabase, including Auth, Postgres, Row Level Security, and private Storage. Google Maps is required for location visualization. The Supabase project has not been created yet, so implementation must isolate environment-specific configuration.

## Goals / Non-Goals

**Goals:**

- Provide one responsive web app with role-specific experiences for Administrators, Coordinators, Observers, and Collaborators.
- Model campaigns, teams, memberships, locations, invitations, and attendance records.
- Authenticate users through Supabase magic links sent by email.
- Validate collaborator check-in and checkout by GPS radius and mandatory selfie.
- Show map-based operational visibility with counts refreshed every 30 seconds.
- Protect sensitive data, CPF, and selfies with role-based access and private storage.

**Non-Goals:**

- Offline check-in/check-out.
- Real-time push updates in the MVP.
- Route planning, schedule/shift assignment, payroll, or productivity scoring.
- Manual check-in exceptions in the collaborator flow.
- Native mobile applications.

## Decisions

### Use Supabase Auth magic links instead of emailed temporary passwords

Supabase magic links reduce password handling, avoid storing temporary credentials, and satisfy invitation/login-by-email requirements. Invitation validity will be represented in application tables and enforced before allowing portal or collaborator actions.

Alternative considered: generate a temporary password and force first-login password change. This adds credential lifecycle complexity and increases risk without improving the MVP field workflow.

### Use Supabase Postgres with RLS as the authorization boundary

Application code will check role permissions for UX and routing, while Supabase Row Level Security will enforce data access for campaigns, teams, attendance records, and private photo metadata. This is important because portal and collaborator clients both access Supabase-backed data.

Alternative considered: enforce authorization only in frontend code. That is insufficient for sensitive CPF, location, and photo data.

### Keep locations directly linked to teams in the MVP

Each location belongs to a campaign and can be linked directly to one or more teams, without schedule or shift assignment. Collaborators can check in at any location linked to one of their teams.

Alternative considered: assign locations by date, time, and individual collaborator. This gives tighter control, but increases operational setup and was intentionally excluded from the MVP.

### Use a campaign-level check radius

Campaigns will define a default check radius in meters, initially 200. All location validation uses this radius in the MVP.

Alternative considered: per-location overrides. This remains a plausible future enhancement, but the MVP will keep radius administration simple.

### Treat attendance as one open record per collaborator

Check-in creates an attendance record with entry photo, GPS coordinates, server timestamp, campaign, team, and location. Checkout closes the same record with exit photo, GPS coordinates, and server timestamp. A collaborator cannot create a new check-in while an open attendance record exists.

Alternative considered: independent check-in and checkout events. A single open attendance record simplifies validation, portal counts, and current-presence queries.

### Store selfies in private Supabase Storage

Selfies will be uploaded to a private bucket and displayed through signed URLs only for Administrators and authorized Coordinators. Observers do not receive selfie URLs or CPF fields.

Alternative considered: public object URLs. Public URLs are inappropriate for biometric-style field photos and campaign personnel data.

### Refresh portal map data every 30 seconds

The map portal will poll current presence and location counts every 30 seconds. This meets operational visibility needs while avoiding realtime channel complexity in the MVP.

Alternative considered: instant realtime subscriptions. Realtime can be added later if polling is insufficient.

## Risks / Trade-offs

- GPS accuracy varies by device and urban environment -> Display current distance and block only after the browser provides a location reading; store reported accuracy with each attendance event.
- Users may deny camera or location permissions -> Collaborator flow must explain the missing permission and refuse check-in/check-out until permission is granted.
- Magic links depend on email deliverability -> Configure Supabase email settings before production and expose invitation resend controls.
- Private photo access can become slow with many signed URLs -> Generate URLs on demand in detail views and avoid loading all selfies on the map.
- Google Maps API key leakage or quota issues -> Restrict the key by domain, monitor quota, and keep the key in environment configuration.
- Supabase project is not created yet -> Keep database migrations, storage bucket setup, and environment variables explicit in implementation tasks.
