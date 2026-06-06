## ADDED Requirements

### Requirement: Campaign management
The system SHALL allow Administrators to create and edit campaigns with a name, status, and default check radius in meters.

#### Scenario: Administrator creates campaign
- **WHEN** an Administrator submits valid campaign details with a default radius of 200 meters
- **THEN** the system MUST create the campaign and make it available for team and location setup

### Requirement: Team management
The system SHALL allow Administrators to create teams within a campaign and assign one or more Coordinators and multiple Collaborators.

#### Scenario: Administrator assigns team members
- **WHEN** an Administrator adds Coordinators and Collaborators to a team
- **THEN** the system MUST persist the memberships with their roles and make them available for authorization and attendance validation

### Requirement: Location management
The system SHALL allow Administrators to create operating locations with name, address, latitude, longitude, campaign, and linked teams.

#### Scenario: Administrator links location to team
- **WHEN** an Administrator links a location to a team
- **THEN** Collaborators in that team MUST be eligible to check in at that location if all attendance validations pass

### Requirement: People registry
The system SHALL require Collaborators, Coordinators, and Observers to have name, email, CPF, profile role, status, and campaign association.

#### Scenario: Duplicate CPF in campaign
- **WHEN** an Administrator attempts to create a person with a CPF already used in the same campaign
- **THEN** the system MUST reject the record

#### Scenario: Same CPF in different campaign
- **WHEN** an Administrator creates a person with a CPF used in another campaign
- **THEN** the system MUST allow the record if the email and CPF are unique within the target campaign

#### Scenario: Invalid CPF
- **WHEN** an Administrator submits a CPF with invalid check digits or format
- **THEN** the system MUST reject the record and show a validation error
