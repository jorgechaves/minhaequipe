## 1. Project Foundation

- [x] 1.1 Choose and scaffold the responsive web application stack for mobile collaborator flow and desktop/mobile portal
- [x] 1.2 Add environment configuration for Supabase URL, Supabase anon key, Supabase service role usage where needed, Google Maps API key, and app URL
- [x] 1.3 Add shared route/layout structure for public login, collaborator app, and portal areas
- [x] 1.4 Add shared UI primitives for forms, tables, map containers, status badges, filters, dialogs, and mobile camera/location states

## 2. Supabase Data Model and Security

- [x] 2.1 Create database migrations for campaigns, profiles, teams, team memberships, locations, team-location links, invitations, and attendance records
- [x] 2.2 Add CPF validation and unique constraints for CPF and email within each campaign
- [x] 2.3 Add attendance constraints that prevent more than one open attendance record per collaborator
- [x] 2.4 Add Row Level Security policies for Administrator, Coordinator, Observer, and Collaborator access boundaries
- [x] 2.5 Create private Supabase Storage bucket and storage policies for check-in and checkout selfies
- [x] 2.6 Seed or document initial Administrator creation for first system access

## 3. Authentication and Invitations

- [x] 3.1 Implement email entry and Supabase magic-link authentication flow
- [x] 3.2 Enforce person status and invitation/access validity after authentication
- [x] 3.3 Implement Administrator invitation creation and resend flow
- [x] 3.4 Implement Coordinator invitation resend flow limited to collaborators in assigned teams
- [x] 3.5 Add sign-out and expired-access handling across collaborator app and portal

## 4. Campaign, Team, People, and Location Management

- [x] 4.1 Implement campaign management with default check radius in meters, initially supporting 200 meters
- [x] 4.2 Implement people management with required name, email, CPF, role, status, campaign, and validity fields
- [x] 4.3 Implement team management with one or more coordinators and multiple collaborators
- [x] 4.4 Implement location management with address, latitude, longitude, campaign, and linked teams
- [x] 4.5 Add portal authorization rules so Coordinators only see assigned teams and Observers see read-only limited data

## 5. Collaborator Attendance App

- [x] 5.1 Implement collaborator home screen showing current open attendance status and eligible team locations
- [x] 5.2 Implement browser GPS capture with permission, accuracy, and distance feedback
- [x] 5.3 Implement mandatory selfie capture/upload for check-in
- [x] 5.4 Implement check-in validation for team-linked location, campaign radius, active access, internet connectivity, and no open attendance
- [x] 5.5 Implement mandatory selfie capture/upload for checkout
- [x] 5.6 Implement checkout validation for the open attendance record and campaign radius
- [x] 5.7 Store server timestamps, GPS coordinates, reported accuracy, distance, location, team, and private photo object references

## 6. Portal Dashboard and Map

- [x] 6.1 Implement portal dashboard cards for present collaborators, check-ins today, checkouts today, and blocked or invalid attempts where tracked
- [x] 6.2 Implement Google Maps view with markers for accessible locations and current open-attendance counts
- [x] 6.3 Implement marker detail panel with location, team, present collaborators, and check-in times
- [x] 6.4 Add 30-second automatic refresh for map counts and current-presence data
- [x] 6.5 Implement filters for campaign, team, location, and attendance status
- [x] 6.6 Implement attendance list and detail screens with role-appropriate CPF and selfie visibility
- [x] 6.7 Generate signed selfie URLs only for Administrators and authorized Coordinators

## 7. Verification and Quality

- [x] 7.1 Add unit tests for CPF validation, radius calculation, role permission helpers, and attendance state rules
- [x] 7.2 Add database policy tests or integration checks for each role's access boundaries
- [x] 7.3 Add end-to-end tests for magic-link callback handling, collaborator check-in, blocked outside-radius check-in, and checkout
- [x] 7.4 Add portal tests for map refresh behavior, filters, and sensitive-data hiding for Observers
- [x] 7.5 Verify responsive layouts on mobile and desktop viewports
- [x] 7.6 Document Supabase setup, storage bucket setup, Google Maps key restrictions, and required environment variables
