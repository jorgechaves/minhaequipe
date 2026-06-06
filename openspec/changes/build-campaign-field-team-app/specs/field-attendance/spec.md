## ADDED Requirements

### Requirement: Check-in eligibility
The system SHALL allow Collaborators to check in only at locations linked to one of their teams.

#### Scenario: Collaborator selects linked team location
- **WHEN** a Collaborator selects a location linked to their team
- **THEN** the system MUST continue to GPS and selfie validation

#### Scenario: Collaborator selects unlinked location
- **WHEN** a Collaborator attempts to check in at a location not linked to any of their teams
- **THEN** the system MUST block check-in

### Requirement: GPS radius validation
The system SHALL validate check-in and checkout coordinates against the campaign default radius in meters from the selected location.

#### Scenario: Collaborator is inside radius
- **WHEN** the Collaborator's browser location is within the campaign radius of the selected location
- **THEN** the system MUST allow the attendance action to continue if selfie validation also passes

#### Scenario: Collaborator is outside radius
- **WHEN** the Collaborator's browser location is outside the campaign radius of the selected location
- **THEN** the system MUST block the attendance action and show the approximate distance from the location

### Requirement: Mandatory selfie capture
The system SHALL require a selfie photo for every Collaborator check-in and checkout.

#### Scenario: Collaborator submits check-in with selfie
- **WHEN** a Collaborator submits check-in with a valid selfie upload and valid GPS position
- **THEN** the system MUST create an open attendance record

#### Scenario: Collaborator submits checkout without selfie
- **WHEN** a Collaborator attempts checkout without a valid selfie upload
- **THEN** the system MUST block checkout

### Requirement: Single open attendance
The system SHALL prevent a Collaborator from having more than one open attendance record.

#### Scenario: Collaborator already has open check-in
- **WHEN** a Collaborator with an open attendance record attempts a new check-in
- **THEN** the system MUST block the new check-in and show the open attendance status with a checkout action

#### Scenario: Collaborator checks out open attendance
- **WHEN** a Collaborator with an open attendance record submits valid checkout GPS and selfie data
- **THEN** the system MUST close the existing attendance record with server timestamp, checkout coordinates, and checkout selfie reference

### Requirement: Server-side attendance timestamps
The system SHALL use server-generated timestamps for check-in and checkout times.

#### Scenario: Device clock is incorrect
- **WHEN** a Collaborator submits attendance from a device with an incorrect local clock
- **THEN** the system MUST record check-in and checkout times using the server time

### Requirement: Internet-required attendance
The system SHALL require an active connection to complete check-in and checkout.

#### Scenario: Collaborator is offline
- **WHEN** a Collaborator attempts check-in or checkout without network connectivity
- **THEN** the system MUST refuse to complete the action and MUST NOT queue an offline attendance record
