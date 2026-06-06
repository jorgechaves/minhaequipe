# Security model

- Supabase Row Level Security is the database authorization boundary.
- Administrators can manage campaign, team, people, locations, invitations, attendance, and selfies for their campaign.
- Coordinators can read assigned team data and resend invitations for collaborators in their teams.
- Observers can read portal counts, map markers, names, and statuses without CPF or selfie access.
- Collaborators can read and write only their own attendance workflow.
- Selfies are stored in the private `checkin-photos` bucket and must be exposed through signed URLs.
- The browser never receives the Supabase service role key.
