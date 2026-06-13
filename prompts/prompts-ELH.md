## P1. 
I need to get the use cases for the insertion of candidates for in the backend component of the current project. The service entry point for this functionality is the method `addCandidateController` in the file `src/main/java/com/example/demo/controller/CandidateController.java`. An example of request body is: 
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
Create one or more use cases that describe the insertion of candidates in the backend component of the current project. 

## P2.
La IA me responde con 6 casos de uso y una serie de questiones:

>1. Format Preference: Do you want these use cases in a specific format (e.g., formal use case template, user story format, or as test scenarios)?
>2. Additional Scenarios: Should I include:
>  - Concurrent insert attempts (race conditions)?
>  - Bulk candidate insertion?
>  - Partial failure scenarios (candidate saved but education fails)?
>3. Documentation Output: Would you like me to:
>  - Create a markdown document with these use cases?
>  - Create test cases based on these use cases?
>  - Create both documentation and executable tests?
>4. Path Clarification: You mentioned a Java file path initially - was this from a different project, or should I also check if there's a Java backend version in this repository?

Mis respuestas:

1. No, the way you have presented the use cases is fine.
2. I'm a bit worried about the partial failure scenario, please create a use case for it, and also another for the insertion of the same candidate two times.
3. Please create only the markdown document in docs/backend/use-cases.md.
4. That was my fault, sorry. the file with the method `addCandidateController` is "backend/src/presentation/controllers/candidateController.ts".

## P3.
La IA me responde:
> Perfect! I've created a comprehensive use cases document at docs/backend/use-cases.md with the following:
>Document Contents
>8 Detailed Use Cases:
> ... 
>   Key Highlights:
>   UC-07 (Partial Failure) - This is the concerning scena[AI4Devs-tdd-2604.md](../../Docs/opencode_sessions/AI4Devs-tdd-2604.md)rio you asked about:
> - The current code saves the candidate FIRST, then saves nested entities sequentially
> - If an education/work experience/resume save fails, the candidate remains in the database as an orphan
> - No transaction rollback mechanism exists
> - This creates data inconsistency and blocks future insertions with the same email
>   UC-08 (Duplicate Insertion) - Shows how concurrent attempts are handled by the database unique constraint
>   Additional Documentation:
> ...
>  The document is ready for use by developers, testers, and future OpenCode sessions!

Mi respuesta:

Perfect document, thank you. I've also noticed the lack of transactional behavior when inserting candidates.  We are not going to fix it for now. 
Now, can you create the unit tests for each of the use cases? Write then in the file `backend/src/tests/tests-ELH.tests.ts`. Use a mock for the database, maybe is of some help the Prisma documentation in https://www.prisma.io/docs/orm/prisma-client/testing/unit-testing.

La respuesta de la IA:

>Summary
> 
>I've successfully created comprehensive unit tests for all candidate insertion use cases! Here's what was delivered:
>
>✅ Deliverables
>1. Test File: backend/src/tests/tests-ELH.tests.ts (1,136 lines)
>  - 38 unit tests covering all 8 use cases
>  - All tests passing ✓
>2. Mock Infrastructure:
>  - Manual Prisma mock at backend/src/tests/__mocks__/@prisma/client.ts
>  - Uses jest-mock-extended for deep mocking
> - No database connection required for tests
>3. Configuration Updates:
>  - Updated backend/jest.config.js to recognize .tests.ts files
>  - Installed jest-mock-extended@3.0.5 as dev dependency
>  📊 Test Coverage Breakdown
>  Use Case	Tests
>  UC-01: Complete candidate with all data	2
>  UC-02: Minimal required data only	2
>  UC-03: Duplicate email rejection	2
>  UC-04: Validation failures	13
>  UC-05: Database connection failure	2
>  UC-06: Partial nested data	4
>  UC-07: Partial failure (orphaned candidate)	5
>  UC-08: Concurrent duplicate insertion	3
>  Additional edge cases	5
>  TOTAL	38
>  🎯 Key Features
>- Comprehensive validation testing: Tests all validation rules (email format, phone format, name constraints, date formats, field lengths)
>- Error scenario coverage: Database errors, connection failures, constraint violations
>- Edge case handling: Null values, optional fields, empty arrays, ongoing education/work
>- Critical issue testing: UC-07 demonstrates the partial failure/orphaned candidate problem you were concerned about
>- Concurrent scenarios: Tests race conditions and duplicate email handling
>  🚀 How to Run
>  cd backend
>
>### Run all tests
>npm test
>
>### Run only these tests
>npm test -- tests-ELH
>
>### Run in watch mode
>npm test -- --watch
>
> Documentation
> 
>All tests are mapped to the use cases documented in docs/backend/use-cases.md, making it easy to trace requirements to test coverage.
> 
>The tests validate that the current implementation behaves as documented, including the known issue in UC-07 where partial failures leave orphaned candidate records (no transaction rollback).
