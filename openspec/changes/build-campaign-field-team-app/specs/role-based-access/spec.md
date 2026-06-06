## ADDED Requirements

### Requirement: Role-specific access control
The system SHALL support Administrator, Coordinator, Observer, and Collaborator roles with role-specific access to application features and data.

#### Scenario: Administrator accesses all campaign data
- **WHEN** an Administrator opens the portal
- **THEN** the system MUST allow access to campaign, team, location, people, invitation, attendance, map, and selfie management for all campaigns they administer

#### Scenario: Coordinator accesses assigned teams
- **WHEN** a Coordinator opens the portal
- **THEN** the system MUST show only teams, collaborators, locations, attendance records, and selfies for teams where the user is a coordinator

#### Scenario: Observer accesses limited portal data
- **WHEN** an Observer opens the portal
- **THEN** the system MUST show map, counts, names, and status without CPF fields or selfie access

#### Scenario: Collaborator accesses own attendance workflow
- **WHEN** a Collaborator signs in
- **THEN** the system MUST only allow access to their own check-in, checkout, profile, and attendance status

### Requirement: Sensitive data protection
The system SHALL protect CPF values and selfie photos from unauthorized roles.

#### Scenario: Observer requests sensitive fields
- **WHEN** an Observer views attendance or people data
- **THEN** the system MUST omit CPF values and selfie URLs from the response and interface

#### Scenario: Collaborator requests another collaborator record
- **WHEN** a Collaborator attempts to access another collaborator's attendance record
- **THEN** the system MUST deny access
