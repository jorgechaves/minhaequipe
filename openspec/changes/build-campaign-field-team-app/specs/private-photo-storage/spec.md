## ADDED Requirements

### Requirement: Private selfie storage
The system SHALL store check-in and checkout selfies in a private Supabase Storage bucket.

#### Scenario: Selfie upload succeeds
- **WHEN** a Collaborator submits a valid selfie during check-in or checkout
- **THEN** the system MUST upload the file to private storage and store only the private object reference in the attendance record

### Requirement: Signed selfie access
The system SHALL expose selfies through temporary signed URLs only to authorized Administrators and Coordinators.

#### Scenario: Authorized user requests selfie
- **WHEN** an Administrator or authorized Coordinator opens an attendance detail with a selfie
- **THEN** the system MUST generate a temporary signed URL for that selfie

#### Scenario: Unauthorized user requests selfie
- **WHEN** an Observer, unrelated Coordinator, or another Collaborator requests a selfie
- **THEN** the system MUST deny access and MUST NOT generate a signed URL

### Requirement: Structured photo object paths
The system SHALL store selfie objects using a path structure that includes campaign, collaborator, attendance record, and event type.

#### Scenario: Checkout selfie is stored
- **WHEN** a checkout selfie is uploaded
- **THEN** the system MUST store the object under a path that identifies the campaign, collaborator, attendance record, and checkout event
