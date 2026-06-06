## ADDED Requirements

### Requirement: Email magic-link authentication
The system SHALL authenticate users with Supabase magic links sent to their registered email address.

#### Scenario: Registered user requests login link
- **WHEN** a registered active user submits their email
- **THEN** the system MUST send a magic link to that email using Supabase Auth

#### Scenario: Unknown email requests login link
- **WHEN** an email without an eligible person record requests access
- **THEN** the system MUST avoid granting access and show a generic response that does not reveal whether the email exists

### Requirement: Invitation validity
The system SHALL enforce invitation or access validity before allowing authenticated users to use protected features.

#### Scenario: Expired collaborator invitation
- **WHEN** a Collaborator authenticates with an expired invitation or expired access validity
- **THEN** the system MUST block access to check-in and checkout and show that access is expired

#### Scenario: Active collaborator invitation
- **WHEN** a Collaborator authenticates with active access validity
- **THEN** the system MUST allow the collaborator to continue to the attendance workflow

### Requirement: Invitation management
The system SHALL allow Administrators to invite users by email and allow Coordinators to resend invitations only for Collaborators in their teams.

#### Scenario: Coordinator resends team invitation
- **WHEN** a Coordinator resends an invitation for a Collaborator assigned to their team
- **THEN** the system MUST send a new magic-link email without allowing the Coordinator to change campaign or location setup
