## Why

Campaign field operations need a reliable way to organize teams, assign operating locations, verify collaborator presence on site, and give coordinators and observers a live operational view. The MVP should support responsive mobile check-in/check-out in the field and a desktop/mobile portal for administration and map monitoring.

## What Changes

- Add a responsive web application for campaign field-team management.
- Add role-based access for Administrators, Coordinators, Observers, and Collaborators.
- Add campaign, team, collaborator, coordinator, observer, and location management.
- Allow each team to have one or more coordinators, multiple collaborators, and directly linked operating locations.
- Allow collaborators to authenticate by Supabase magic link sent to their email.
- Require collaborators to check in and check out at a team location using GPS validation within the campaign default radius, initially 200 meters.
- Require a selfie photo for every collaborator check-in and checkout.
- Prevent a collaborator from having more than one open check-in at the same time.
- Add a portal map using Google Maps that shows locations, teams, and current collaborator counts, refreshing every 30 seconds.
- Store private selfie photos in Supabase Storage and expose them only to authorized roles.

## Capabilities

### New Capabilities

- `role-based-access`: User roles, authorization rules, and profile-specific access boundaries.
- `campaign-team-management`: Campaign, team, people, invitation, and location administration.
- `collaborator-authentication`: Email-based collaborator access using Supabase magic links and invitation validity.
- `field-attendance`: GPS-validated check-in/check-out with selfie capture and one open presence per collaborator.
- `operations-map-portal`: Portal dashboards, Google Maps visualization, current counts, filters, and presence details.
- `private-photo-storage`: Private storage, access control, and signed retrieval of check-in/check-out selfies.

### Modified Capabilities

- None.

## Impact

- Requires a web frontend that works on mobile and desktop.
- Requires Supabase Auth, Postgres, Row Level Security, and private Supabase Storage.
- Requires Google Maps integration for administrative and monitoring views.
- Requires email delivery for invitations and magic-link login.
- Introduces data models for campaigns, teams, user profiles, team memberships, locations, invitations, and attendance records.
