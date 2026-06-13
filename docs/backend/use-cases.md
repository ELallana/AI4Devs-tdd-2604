# Use Cases: Candidate Insertion

## Overview

This document describes the use cases for the candidate insertion functionality in the LTI (Talent Tracking System) backend component.

**Service Entry Point:** `backend/src/presentation/controllers/candidateController.ts:4` - `addCandidateController`

**API Endpoint:** `POST http://localhost:3010/candidates`

**Request Flow:**
1. Route Layer (`candidateRoutes.ts`) - Receives POST request
2. Controller Layer (`candidateController.ts`) - `addCandidateController`
3. Service Layer (`candidateService.ts`) - `addCandidate` with validation and business logic
4. Domain Layer (`Candidate.ts`, `Education.ts`, `WorkExperience.ts`, `Resume.ts`) - Models with Prisma ORM

---

## Example Request Body

```json
{
    "firstName": "Albert",
    "lastName": "Saelices",
    "email": "albert.saelices@gmail.com",
    "phone": "656874937",
    "address": "Calle Sant Dalmir 2, 5ºB. Barcelona",
    "educations": [
        {
            "institution": "UC3M",
            "title": "Computer Science",
            "startDate": "2006-12-31",
            "endDate": "2010-12-26"
        }
    ],
    "workExperiences": [
        {
            "company": "Coca Cola",
            "position": "SWE",
            "description": "",
            "startDate": "2011-01-13",
            "endDate": "2013-01-17"
        }
    ],
    "cv": {
        "filePath": "uploads/1715760936750-cv.pdf",
        "fileType": "application/pdf"
    }
}
```

---

## Use Cases

### UC-01: Insert Complete Candidate with All Data

**Actor:** Client Application / API Consumer

**Precondition:** 
- PostgreSQL database is running and accessible
- Docker container is up (`docker-compose up -d`)
- Prisma migrations have been applied

**Main Flow:**
1. Client sends POST request to `/candidates` with complete candidate data including:
   - Required fields: `firstName`, `lastName`, `email`
   - Optional fields: `phone`, `address`
   - Nested arrays: `educations[]`, `workExperiences[]`
   - Nested object: `cv`
2. System validates all input fields according to validation rules (see Validation Rules section)
3. System creates candidate record in database
4. System iterates through `educations` array and creates associated education records
5. System iterates through `workExperiences` array and creates associated work experience records
6. System creates resume/CV record with auto-generated `uploadDate`
7. System returns HTTP 201 status with success message and saved candidate data

**Expected Response:**
```json
{
    "message": "Candidate added successfully",
    "data": {
        "id": 1,
        "firstName": "Albert",
        "lastName": "Saelices",
        "email": "albert.saelices@gmail.com",
        "phone": "656874937",
        "address": "Calle Sant Dalmir 2, 5ºB. Barcelona"
    }
}
```

**Postcondition:** 
- Candidate and all nested entities (educations, work experiences, resume) are persisted in database
- Foreign key relationships are correctly established with `candidateId`

**Code References:**
- `candidateController.ts:4-16`
- `candidateService.ts:7-55`
- `Candidate.ts:31-111`

---

### UC-02: Insert Candidate with Minimal Required Data

**Actor:** Client Application / API Consumer

**Precondition:** Database is running and accessible

**Main Flow:**
1. Client sends POST request with only required fields:
   ```json
   {
       "firstName": "John",
       "lastName": "Doe",
       "email": "john.doe@example.com"
   }
   ```
2. System validates required fields (`firstName`, `lastName`, `email`)
3. System creates candidate record without optional fields or nested entities
4. System returns HTTP 201 status with candidate data

**Expected Response:**
```json
{
    "message": "Candidate added successfully",
    "data": {
        "id": 2,
        "firstName": "John",
        "lastName": "Doe",
        "email": "john.doe@example.com",
        "phone": null,
        "address": null
    }
}
```

**Postcondition:** 
- Candidate created with only core required data
- No associated education, work experience, or resume records

**Code References:**
- `candidateService.ts:20-27` (educations conditional check)
- `candidateService.ts:30-37` (workExperiences conditional check)
- `candidateService.ts:40-45` (cv conditional check)

---

### UC-03: Duplicate Email Rejection

**Actor:** Client Application / API Consumer

**Precondition:** 
- Database contains a candidate with email `existing@example.com`

**Main Flow:**
1. Client sends POST request with candidate data containing duplicate email:
   ```json
   {
       "firstName": "Jane",
       "lastName": "Smith",
       "email": "existing@example.com"
   }
   ```
2. System validates input data successfully
3. System attempts to save candidate to database
4. PostgreSQL raises unique constraint violation (Prisma error code `P2002`) on `email` field
5. Service layer catches error and throws: `"The email already exists in the database"`
6. Controller returns HTTP 400 status with error message

**Expected Response:**
```json
{
    "message": "Error adding candidate",
    "error": "The email already exists in the database"
}
```

**Postcondition:** 
- No new candidate created
- Database remains unchanged
- Client receives clear error message

**Code References:**
- `candidateService.ts:48-50` (P2002 error handling)
- `schema.prisma:21` (unique constraint on email field)

---

### UC-04: Validation Failure - Invalid Input Data

**Actor:** Client Application / API Consumer

**Precondition:** Request contains data that violates validation rules

**Main Flow:**
1. Client sends POST request with invalid data (examples below)
2. System executes `validateCandidateData()` function
3. Validator detects errors and throws validation exception
4. Service layer catches error and re-throws it
5. Controller catches error and returns HTTP 400 status with error message

**Example Invalid Inputs:**

**Invalid Email:**
```json
{
    "firstName": "John",
    "lastName": "Doe",
    "email": "invalid-email"
}
```
**Expected Response:** `{"message": "Error adding candidate", "error": "Invalid email"}`

**Invalid Phone Format:**
```json
{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "123456789"
}
```
**Expected Response:** `{"message": "Error adding candidate", "error": "Invalid phone"}`

**Name Too Long:**
```json
{
    "firstName": "ThisNameIsWayTooLongAndExceedsTheMaximumAllowedCharacterLimitOf100CharactersWhichIsDefinedInTheDatabaseSchema",
    "lastName": "Doe",
    "email": "john@example.com"
}
```
**Expected Response:** `{"message": "Error adding candidate", "error": "Invalid name: ThisNameIsWayTooLong..."}`

**Invalid Date Format:**
```json
{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "educations": [
        {
            "institution": "MIT",
            "title": "Computer Science",
            "startDate": "01-01-2020"
        }
    ]
}
```
**Expected Response:** `{"message": "Error adding candidate", "error": "Invalid date"}`

**Postcondition:** 
- No data persisted to database
- Client receives specific validation error message

**Validation Rules:**

| Field | Rule | Regex/Constraint |
|-------|------|------------------|
| `firstName` | 2-100 chars, letters only (Spanish accents allowed) | `/^[a-zA-ZñÑáéíóúÁÉÍÓÚ ]+$/` |
| `lastName` | 2-100 chars, letters only (Spanish accents allowed) | `/^[a-zA-ZñÑáéíóúÁÉÍÓÚ ]+$/` |
| `email` | Valid email format, max 255 chars (DB) | `/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/` |
| `phone` | Optional, Spanish format: (6\|7\|9)XXXXXXXX | `/^(6\|7\|9)\d{8}$/` |
| `address` | Optional, max 100 chars | Length check only |
| `educations[].institution` | Required, max 100 chars | Length check |
| `educations[].title` | Required, max 100 chars | Length check |
| `educations[].startDate` | Required, YYYY-MM-DD format | `/^\d{4}-\d{2}-\d{2}$/` |
| `educations[].endDate` | Optional, YYYY-MM-DD format | `/^\d{4}-\d{2}-\d{2}$/` |
| `workExperiences[].company` | Required, max 100 chars | Length check |
| `workExperiences[].position` | Required, max 100 chars | Length check |
| `workExperiences[].description` | Optional, max 200 chars | Length check |
| `workExperiences[].startDate` | Required, YYYY-MM-DD format | `/^\d{4}-\d{2}-\d{2}$/` |
| `workExperiences[].endDate` | Optional, YYYY-MM-DD format | `/^\d{4}-\d{2}-\d{2}$/` |
| `cv.filePath` | Required if cv present, string type | Type check |
| `cv.fileType` | Required if cv present, string type | Type check |

**Code References:**
- `validator.ts:80-107` (main validation function)
- `validator.ts:1-4` (regex patterns)

---

### UC-05: Database Connection Failure

**Actor:** Client Application / API Consumer

**Precondition:** 
- PostgreSQL database is not accessible (Docker container stopped, network issue, wrong credentials)

**Main Flow:**
1. Client sends valid POST request with correct data
2. System passes validation successfully
3. System attempts to connect to database via Prisma
4. Prisma raises `PrismaClientInitializationError`
5. Domain model catches error and throws: `"No se pudo conectar con la base de datos. Por favor, asegúrese de que el servidor de base de datos esté en ejecución."`
6. Controller returns HTTP 400 status with error message

**Expected Response:**
```json
{
    "message": "Error adding candidate",
    "error": "No se pudo conectar con la base de datos. Por favor, asegúrese de que el servidor de base de datos esté en ejecución."
}
```

**Postcondition:** 
- No data persisted
- Client receives infrastructure error message

**Code References:**
- `Candidate.ts:103-106` (connection error handling in create operation)
- `Candidate.ts:85-87` (connection error handling in update operation)

---

### UC-06: Insert Candidate with Partial Nested Data

**Actor:** Client Application / API Consumer

**Precondition:** Database is running and accessible

**Main Flow:**
1. Client sends POST request with candidate data including only some nested entities
2. System validates all present fields
3. System creates candidate record
4. System creates only the provided nested entities
5. System returns HTTP 201 status with candidate data

**Example Scenarios:**

**Scenario A: Only educations, no work experiences or CV:**
```json
{
    "firstName": "Maria",
    "lastName": "Garcia",
    "email": "maria@example.com",
    "educations": [
        {
            "institution": "Stanford",
            "title": "MBA",
            "startDate": "2015-09-01",
            "endDate": "2017-06-15"
        }
    ]
}
```

**Scenario B: Only work experiences, no educations or CV:**
```json
{
    "firstName": "Carlos",
    "lastName": "Lopez",
    "email": "carlos@example.com",
    "workExperiences": [
        {
            "company": "Google",
            "position": "Software Engineer",
            "description": "Backend development",
            "startDate": "2018-01-10",
            "endDate": "2020-05-20"
        }
    ]
}
```

**Scenario C: Only CV, no educations or work experiences:**
```json
{
    "firstName": "Ana",
    "lastName": "Martinez",
    "email": "ana@example.com",
    "cv": {
        "filePath": "uploads/resume-ana.pdf",
        "fileType": "application/pdf"
    }
}
```

**Postcondition:** 
- Candidate created with only provided nested data
- Missing nested entities remain empty (no records created)

**Code References:**
- `candidateService.ts:20` (conditional: `if (candidateData.educations)`)
- `candidateService.ts:30` (conditional: `if (candidateData.workExperiences)`)
- `candidateService.ts:40` (conditional: `if (candidateData.cv && Object.keys(candidateData.cv).length > 0)`)

---

### UC-07: Partial Failure - Candidate Saved but Nested Entity Fails

**Actor:** Client Application / API Consumer

**Precondition:** 
- Database is running
- Request contains valid candidate data but invalid nested entity data

**Main Flow:**
1. Client sends POST request with valid candidate but invalid nested entity (e.g., education with null candidateId constraint violation)
2. System validates input data (validation may pass as it's a runtime database constraint)
3. System successfully creates and saves candidate record to database
4. System obtains `candidateId` from saved candidate
5. System attempts to save first education record
6. Database operation fails (e.g., foreign key constraint, data type error, database constraint violation)
7. Service layer throws the database error
8. Controller catches error and returns HTTP 400 status

**Example Scenario:**
```json
{
    "firstName": "Pedro",
    "lastName": "Sanchez",
    "email": "pedro@example.com",
    "educations": [
        {
            "institution": "MIT",
            "title": "Computer Science",
            "startDate": "invalid-date-causing-db-error"
        }
    ]
}
```

**Expected Response:**
```json
{
    "message": "Error adding candidate",
    "error": "[Database error details]"
}
```

**Postcondition (Critical Issue):** 
- **Candidate record IS persisted in database** (orphaned record)
- **Education/WorkExperience/Resume records are NOT created**
- Database is left in inconsistent state
- Subsequent attempts with same email will fail due to unique constraint
- Manual cleanup or retry logic required

**Technical Analysis:**

The current implementation does NOT use database transactions. The flow is:

1. `candidate.save()` executes **first** (`candidateService.ts:16`)
2. Nested entities are saved **sequentially after** (`candidateService.ts:24, 34, 43`)
3. If any nested entity fails, the candidate remains in database

**Issue Location:** `candidateService.ts:15-46`

The error handling at `candidateService.ts:47-54` only catches errors from the `try` block but does NOT rollback the candidate creation.

**Recommendation:** 
- Implement database transaction using Prisma's transaction API
- OR use nested creates in a single Prisma operation
- OR implement compensating transaction (delete candidate if nested entities fail)

**Code References:**
- `candidateService.ts:15-46` (sequential saves without transaction)
- `Education.ts:42-44` (individual education save)
- `WorkExperience.ts:45-47` (individual work experience save)
- `Resume.ts:30-37` (individual resume save)

---

### UC-08: Concurrent Duplicate Insertion Attempts

**Actor:** Multiple Client Applications / API Consumers

**Precondition:** 
- Two or more clients attempt to insert the same candidate (same email) simultaneously

**Main Flow:**
1. Client A sends POST request with email `concurrent@example.com`
2. Client B sends POST request with email `concurrent@example.com` (near-simultaneous)
3. Both requests pass validation concurrently
4. Both requests attempt to create candidate record
5. Database uses unique constraint on email field to serialize operations
6. First request (A or B, depending on timing) successfully creates candidate
7. Second request receives unique constraint violation (P2002)
8. Second request returns HTTP 400 with error message

**Expected Response (for second request):**
```json
{
    "message": "Error adding candidate",
    "error": "The email already exists in the database"
}
```

**Postcondition:** 
- Only one candidate record created
- Database integrity maintained by unique constraint
- Second client receives duplicate email error

**Technical Analysis:**

The unique constraint on the `email` field in the database schema (`schema.prisma:21`) provides atomicity and prevents race conditions at the database level.

**Code References:**
- `schema.prisma:21` (`email String @unique @db.VarChar(255)`)
- `candidateService.ts:48-50` (P2002 error handling)

---

## Error Response Summary

| Error Scenario | HTTP Status | Error Message Pattern |
|----------------|-------------|----------------------|
| Validation failure | 400 | `"Error adding candidate"` with specific validation error |
| Duplicate email | 400 | `"The email already exists in the database"` |
| Database connection failure | 400 | `"No se pudo conectar con la base de datos..."` |
| Partial failure (nested entity) | 400 | Database-specific error message |
| Unknown error | 400 | `"Unknown error"` |
| Unexpected server error | 500 | `"An unexpected error occurred"` (from route layer) |

---

## Architectural Notes

### Current Implementation Characteristics

1. **No Transaction Support:** Candidate and nested entities are saved sequentially without atomic transaction wrapper
2. **Sequential Processing:** Educations, work experiences, and resumes are saved one-by-one in loops
3. **Dual Entry Points:** Both `candidateRoutes.ts` and `candidateController.ts` handle the same POST endpoint with separate error handling
4. **Validation Before Save:** All validation occurs before any database operations
5. **Prisma ORM:** Database operations use Prisma Client with individual model save methods

### Data Flow

```
HTTP POST /candidates
    ↓
candidateRoutes.ts (router.post('/'))
    ↓
candidateController.addCandidate() [exported, called from route]
    ↓
candidateService.addCandidate()
    ↓
    ├─ validateCandidateData()
    ↓
    ├─ new Candidate(data).save() → Prisma: candidate.create()
    ↓
    ├─ for each education → new Education(data).save() → Prisma: education.create()
    ↓
    ├─ for each workExperience → new WorkExperience(data).save() → Prisma: workExperience.create()
    ↓
    └─ if cv exists → new Resume(data).save() → Prisma: resume.create()
```

### Database Schema Summary

```prisma
model Candidate {
  id              Int               @id @default(autoincrement())
  firstName       String            @db.VarChar(100)
  lastName        String            @db.VarChar(100)
  email           String            @unique @db.VarChar(255)
  phone           String?           @db.VarChar(15)
  address         String?           @db.VarChar(100)
  educations      Education[]
  workExperiences WorkExperience[]
  resumes         Resume[]
}

model Education {
  id          Int       @id @default(autoincrement())
  institution String    @db.VarChar(100)
  title       String    @db.VarChar(250)
  startDate   DateTime
  endDate     DateTime?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}

model WorkExperience {
  id          Int       @id @default(autoincrement())
  company     String    @db.VarChar(100)
  position    String    @db.VarChar(100)
  description String?   @db.VarChar(200)
  startDate   DateTime
  endDate     DateTime?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}

model Resume {
  id          Int       @id @default(autoincrement())
  filePath    String    @db.VarChar(500)
  fileType    String    @db.VarChar(50)
  uploadDate  DateTime
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}
```

---

## Testing Recommendations

Based on these use cases, the following test scenarios should be implemented:

1. **Happy Path Tests:**
   - Complete candidate insertion (UC-01)
   - Minimal data insertion (UC-02)
   - Partial nested data variations (UC-06)

2. **Validation Tests:**
   - Each validation rule from UC-04
   - Boundary cases (max length, empty strings, null values)

3. **Error Handling Tests:**
   - Duplicate email (UC-03)
   - Database connection failure (UC-05)
   - Partial failure scenario (UC-07) - **CRITICAL**

4. **Concurrency Tests:**
   - Concurrent duplicate insertions (UC-08)
   - High-volume concurrent unique insertions

5. **Integration Tests:**
   - End-to-end API tests with real database
   - Prisma transaction behavior verification

---

## Known Issues and Recommendations

### Issue #1: Lack of Transaction Support (UC-07)

**Problem:** If nested entity creation fails, the candidate record remains in the database as an orphan.

**Recommendation:** Implement Prisma transaction:

```typescript
// Recommended approach using Prisma nested create
const savedCandidate = await prisma.candidate.create({
    data: {
        firstName: candidateData.firstName,
        lastName: candidateData.lastName,
        email: candidateData.email,
        phone: candidateData.phone,
        address: candidateData.address,
        educations: {
            create: candidateData.educations || []
        },
        workExperiences: {
            create: candidateData.workExperiences || []
        },
        resumes: {
            create: candidateData.cv ? [candidateData.cv] : []
        }
    },
    include: {
        educations: true,
        workExperiences: true,
        resumes: true
    }
});
```

### Issue #2: Duplicate Error Handling

**Problem:** Both `candidateRoutes.ts` and `candidateController.ts` handle errors for the same operation.

**Recommendation:** Consolidate error handling in one layer (preferably controller).

### Issue #3: Phone Validation Region-Specific

**Problem:** Phone validation only accepts Spanish phone numbers.

**Recommendation:** Make phone validation configurable or support international formats.

---

## Document Metadata

- **Created:** 2026-06-13
- **Backend Version:** Based on codebase analysis
- **Prisma Schema:** `backend/prisma/schema.prisma`
- **Main Service:** `backend/src/application/services/candidateService.ts`
- **API Endpoint:** `POST http://localhost:3010/candidates`
