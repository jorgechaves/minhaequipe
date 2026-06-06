## ADDED Requirements

### Requirement: Portal dashboard
The system SHALL provide a portal dashboard with operational counts for present collaborators, check-ins today, checkouts today, and blocked or invalid attendance attempts where tracked.

#### Scenario: Administrator views dashboard
- **WHEN** an Administrator opens the dashboard
- **THEN** the system MUST show current and daily attendance summary metrics for accessible campaigns

### Requirement: Google Maps location visualization
The system SHALL show operating locations on a Google Maps view with current collaborator counts.

#### Scenario: User views map
- **WHEN** an authorized portal user opens the map
- **THEN** the system MUST display markers for accessible locations and show the count of open attendance records at each location

#### Scenario: User selects map marker
- **WHEN** an authorized portal user selects a location marker
- **THEN** the system MUST show location details, linked team information, current collaborators present, and check-in times according to the user's role permissions

### Requirement: Periodic map refresh
The system SHALL refresh portal map counts and current-presence data every 30 seconds.

#### Scenario: Attendance changes while portal is open
- **WHEN** a collaborator checks in or checks out while a portal map is open
- **THEN** the portal MUST reflect the updated counts after the next 30-second refresh cycle

### Requirement: Portal filters
The system SHALL provide filters for campaign, team, location, and attendance status on portal attendance views.

#### Scenario: Coordinator filters by team
- **WHEN** a Coordinator selects one of their teams in a portal filter
- **THEN** the system MUST show attendance records and map data for that team only

### Requirement: Attendance detail view
The system SHALL provide a detail view for attendance records with timestamps, location validation, coordinates, distance, team, collaborator, and authorized selfie access.

#### Scenario: Coordinator views attendance detail
- **WHEN** a Coordinator opens an attendance record for a collaborator in their team
- **THEN** the system MUST show check-in and checkout details and selfie access when available
