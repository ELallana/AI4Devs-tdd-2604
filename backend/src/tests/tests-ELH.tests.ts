/**
 * Unit Tests for Candidate Insertion Use Cases
 * 
 * These tests cover all use cases documented in docs/backend/use-cases.md
 * Uses jest-mock-extended to mock Prisma Client for isolated unit testing
 * 
 * HOW TO RUN:
 * -----------
 * From backend directory:
 *   npm test                                  # Run all tests
 *   npm test -- tests-ELH                     # Run only these tests
 *   npm test -- --testPathPattern=tests-ELH   # Alternative syntax
 *   npm test -- --watch                       # Run in watch mode
 * 
 * MOCK SETUP:
 * -----------
 * This test file uses a manual mock for @prisma/client located at:
 *   backend/src/tests/__mocks__/@prisma/client.ts
 * 
 * The mock uses jest-mock-extended (installed as dev dependency) to create
 * a deep mock of PrismaClient, allowing us to test database operations without
 * an actual database connection.
 * 
 * TEST COVERAGE:
 * --------------
 * - UC-01: Insert Complete Candidate with All Data (2 tests)
 * - UC-02: Insert Candidate with Minimal Required Data (2 tests)
 * - UC-03: Duplicate Email Rejection (2 tests)
 * - UC-04: Validation Failure - Invalid Input Data (13 tests)
 * - UC-05: Database Connection Failure (2 tests)
 * - UC-06: Insert Candidate with Partial Nested Data (4 tests)
 * - UC-07: Partial Failure - Candidate Saved but Nested Entity Fails (5 tests)
 * - UC-08: Concurrent Duplicate Insertion Attempts (3 tests)
 * - Additional Edge Cases (5 tests)
 * 
 * TOTAL: 38 unit tests covering all documented use cases
 * 
 * Test Structure:
 * - UC-01: Insert Complete Candidate with All Data
 * - UC-02: Insert Candidate with Minimal Required Data
 * - UC-03: Duplicate Email Rejection
 * - UC-04: Validation Failure - Invalid Input Data
 * - UC-05: Database Connection Failure
 * - UC-06: Insert Candidate with Partial Nested Data
 * - UC-07: Partial Failure - Candidate Saved but Nested Entity Fails
 * - UC-08: Concurrent Duplicate Insertion Attempts
 */

import { mockReset } from 'jest-mock-extended';
import { addCandidate } from '../application/services/candidateService';

// Use manual mock from __mocks__/@prisma/client.ts
jest.mock('@prisma/client');

// Import the mocked prisma and Prisma after setting up the mock
import { prismaMock } from './__mocks__/@prisma/client';
import { Prisma } from '@prisma/client';

// Setup: Reset mocks before each test
beforeEach(() => {
    mockReset(prismaMock);
});

// =============================================================================
// UC-01: Insert Complete Candidate with All Data
// =============================================================================

describe('UC-01: Insert Complete Candidate with All Data', () => {
    const completeCandidateData = {
        firstName: 'Albert',
        lastName: 'Saelices',
        email: 'albert.saelices@gmail.com',
        phone: '656874937',
        address: 'Calle Sant Dalmir 2, 5ºB. Barcelona',
        educations: [
            {
                institution: 'UC3M',
                title: 'Computer Science',
                startDate: '2006-12-31',
                endDate: '2010-12-26'
            }
        ],
        workExperiences: [
            {
                company: 'Coca Cola',
                position: 'SWE',
                description: 'Backend development',
                startDate: '2011-01-13',
                endDate: '2013-01-17'
            }
        ],
        cv: {
            filePath: 'uploads/1715760936750-cv.pdf',
            fileType: 'application/pdf'
        }
    };

    test('should successfully insert candidate with all nested entities', async () => {
        // Mock saved candidate response
        const mockSavedCandidate = {
            id: 1,
            firstName: 'Albert',
            lastName: 'Saelices',
            email: 'albert.saelices@gmail.com',
            phone: '656874937',
            address: 'Calle Sant Dalmir 2, 5ºB. Barcelona'
        };

        const mockEducation = {
            id: 1,
            institution: 'UC3M',
            title: 'Computer Science',
            startDate: new Date('2006-12-31'),
            endDate: new Date('2010-12-26'),
            candidateId: 1
        };

        const mockWorkExperience = {
            id: 1,
            company: 'Coca Cola',
            position: 'SWE',
            description: 'Backend development',
            startDate: new Date('2011-01-13'),
            endDate: new Date('2013-01-17'),
            candidateId: 1
        };

        const mockResume = {
            id: 1,
            filePath: 'uploads/1715760936750-cv.pdf',
            fileType: 'application/pdf',
            uploadDate: new Date(),
            candidateId: 1
        };

        // Setup mocks
        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        prismaMock.education.create.mockResolvedValue(mockEducation as any);
        prismaMock.workExperience.create.mockResolvedValue(mockWorkExperience as any);
        prismaMock.resume.create.mockResolvedValue(mockResume as any);

        // Execute
        const result = await addCandidate(completeCandidateData);

        // Verify
        expect(result).toBeDefined();
        expect(result.id).toBe(1);
        expect(result.email).toBe('albert.saelices@gmail.com');
        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.workExperience.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.resume.create).toHaveBeenCalledTimes(1);
    });

    test('should create candidate with multiple educations and work experiences', async () => {
        const multipleNestedData = {
            ...completeCandidateData,
            educations: [
                {
                    institution: 'UC3M',
                    title: 'Computer Science',
                    startDate: '2006-12-31',
                    endDate: '2010-12-26'
                },
                {
                    institution: 'Stanford',
                    title: 'MBA',
                    startDate: '2015-09-01',
                    endDate: '2017-06-15'
                }
            ],
            workExperiences: [
                {
                    company: 'Coca Cola',
                    position: 'SWE',
                    description: 'Backend development',
                    startDate: '2011-01-13',
                    endDate: '2013-01-17'
                },
                {
                    company: 'Google',
                    position: 'Senior SWE',
                    description: 'Frontend development',
                    startDate: '2014-02-01',
                    endDate: '2018-12-31'
                }
            ]
        };

        const mockSavedCandidate = {
            id: 2,
            firstName: 'Albert',
            lastName: 'Saelices',
            email: 'albert.saelices@gmail.com',
            phone: '656874937',
            address: 'Calle Sant Dalmir 2, 5ºB. Barcelona'
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        prismaMock.education.create.mockResolvedValue({} as any);
        prismaMock.workExperience.create.mockResolvedValue({} as any);
        prismaMock.resume.create.mockResolvedValue({} as any);

        const result = await addCandidate(multipleNestedData);

        expect(result).toBeDefined();
        expect(prismaMock.education.create).toHaveBeenCalledTimes(2);
        expect(prismaMock.workExperience.create).toHaveBeenCalledTimes(2);
    });
});

// =============================================================================
// UC-02: Insert Candidate with Minimal Required Data
// =============================================================================

describe('UC-02: Insert Candidate with Minimal Required Data', () => {
    test('should successfully insert candidate with only required fields', async () => {
        const minimalData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com'
        };

        const mockSavedCandidate = {
            id: 3,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);

        const result = await addCandidate(minimalData);

        expect(result).toBeDefined();
        expect(result.id).toBe(3);
        expect(result.firstName).toBe('John');
        expect(result.lastName).toBe('Doe');
        expect(result.email).toBe('john.doe@example.com');
        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.create).not.toHaveBeenCalled();
        expect(prismaMock.workExperience.create).not.toHaveBeenCalled();
        expect(prismaMock.resume.create).not.toHaveBeenCalled();
    });

    test('should handle optional phone number when provided', async () => {
        const dataWithPhone = {
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane.smith@example.com',
            phone: '612345678'
        };

        const mockSavedCandidate = {
            id: 4,
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane.smith@example.com',
            phone: '612345678',
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);

        const result = await addCandidate(dataWithPhone);

        expect(result.phone).toBe('612345678');
    });
});

// =============================================================================
// UC-03: Duplicate Email Rejection
// =============================================================================

describe('UC-03: Duplicate Email Rejection', () => {
    test('should reject candidate with duplicate email (P2002 error)', async () => {
        const duplicateEmailData = {
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'existing@example.com'
        };

        // Mock Prisma unique constraint violation
        const prismaError = new Error('Unique constraint failed') as any;
        prismaError.code = 'P2002';
        prismaError.meta = { target: ['email'] };

        prismaMock.candidate.create.mockRejectedValue(prismaError);

        await expect(addCandidate(duplicateEmailData)).rejects.toThrow(
            'The email already exists in the database'
        );

        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
    });

    test('should provide clear error message for duplicate email', async () => {
        const duplicateData = {
            firstName: 'Test',
            lastName: 'User',
            email: 'duplicate@test.com'
        };

        const prismaError = new Error() as any;
        prismaError.code = 'P2002';

        prismaMock.candidate.create.mockRejectedValue(prismaError);

        try {
            await addCandidate(duplicateData);
            fail('Should have thrown an error');
        } catch (error: any) {
            expect(error.message).toBe('The email already exists in the database');
        }
    });
});

// =============================================================================
// UC-04: Validation Failure - Invalid Input Data
// =============================================================================

describe('UC-04: Validation Failure - Invalid Input Data', () => {
    test('should reject invalid email format', async () => {
        const invalidEmailData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'invalid-email'
        };

        await expect(addCandidate(invalidEmailData)).rejects.toThrow('Invalid email');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject invalid phone format', async () => {
        const invalidPhoneData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            phone: '123456789' // Invalid: doesn't start with 6, 7, or 9
        };

        await expect(addCandidate(invalidPhoneData)).rejects.toThrow('Invalid phone');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject name that is too short', async () => {
        const shortNameData = {
            firstName: 'J', // Too short (min 2 chars)
            lastName: 'Doe',
            email: 'john@example.com'
        };

        await expect(addCandidate(shortNameData)).rejects.toThrow('Invalid name');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject name that is too long', async () => {
        const longNameData = {
            firstName: 'A'.repeat(101), // Too long (max 100 chars)
            lastName: 'Doe',
            email: 'john@example.com'
        };

        await expect(addCandidate(longNameData)).rejects.toThrow('Invalid name');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject name with invalid characters', async () => {
        const invalidCharsData = {
            firstName: 'John123', // Contains numbers
            lastName: 'Doe',
            email: 'john@example.com'
        };

        await expect(addCandidate(invalidCharsData)).rejects.toThrow('Invalid name');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject address that is too long', async () => {
        const longAddressData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            address: 'A'.repeat(101) // Too long (max 100 chars)
        };

        await expect(addCandidate(longAddressData)).rejects.toThrow('Invalid address');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject invalid date format in education', async () => {
        const invalidDateData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            educations: [
                {
                    institution: 'MIT',
                    title: 'Computer Science',
                    startDate: '01-01-2020' // Invalid format (should be YYYY-MM-DD)
                }
            ]
        };

        await expect(addCandidate(invalidDateData)).rejects.toThrow('Invalid date');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject education with missing required fields', async () => {
        const missingInstitutionData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            educations: [
                {
                    institution: '', // Missing required field
                    title: 'Computer Science',
                    startDate: '2020-01-01'
                }
            ]
        };

        await expect(addCandidate(missingInstitutionData)).rejects.toThrow('Invalid institution');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject work experience with invalid company length', async () => {
        const invalidCompanyData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            workExperiences: [
                {
                    company: 'A'.repeat(101), // Too long
                    position: 'Developer',
                    startDate: '2020-01-01'
                }
            ]
        };

        await expect(addCandidate(invalidCompanyData)).rejects.toThrow('Invalid company');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject work experience with description too long', async () => {
        const longDescriptionData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            workExperiences: [
                {
                    company: 'Google',
                    position: 'Developer',
                    description: 'A'.repeat(201), // Too long (max 200 chars)
                    startDate: '2020-01-01'
                }
            ]
        };

        await expect(addCandidate(longDescriptionData)).rejects.toThrow('Invalid description');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should reject invalid CV data structure', async () => {
        const invalidCVData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            cv: {
                filePath: 123 // Should be string
            }
        };

        await expect(addCandidate(invalidCVData)).rejects.toThrow('Invalid CV data');
        expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });

    test('should accept valid Spanish name with accents', async () => {
        const spanishNameData = {
            firstName: 'José',
            lastName: 'García',
            email: 'jose.garcia@example.com'
        };

        const mockSavedCandidate = {
            id: 5,
            firstName: 'José',
            lastName: 'García',
            email: 'jose.garcia@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);

        const result = await addCandidate(spanishNameData);

        expect(result.firstName).toBe('José');
        expect(result.lastName).toBe('García');
    });

    test('should accept valid Spanish phone numbers', async () => {
        const testCases = [
            { phone: '612345678', description: 'starting with 6' },
            { phone: '712345678', description: 'starting with 7' },
            { phone: '912345678', description: 'starting with 9' }
        ];

        for (const testCase of testCases) {
            const data = {
                firstName: 'Test',
                lastName: 'User',
                email: `test${testCase.phone}@example.com`,
                phone: testCase.phone
            };

            const mockSaved = {
                id: 100,
                ...data,
                address: null
            };

            prismaMock.candidate.create.mockResolvedValue(mockSaved as any);

            const result = await addCandidate(data);
            expect(result.phone).toBe(testCase.phone);
        }
    });
});

// =============================================================================
// UC-05: Database Connection Failure
// =============================================================================

describe('UC-05: Database Connection Failure', () => {
    test('should handle database connection failure gracefully', async () => {
        const validData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com'
        };

        // Mock PrismaClientInitializationError
        const connectionError = new Prisma.PrismaClientInitializationError(
            'Unable to connect to database',
            '5.13.0'
        );
        
        // Make sure it's recognized as a PrismaClientInitializationError
        Object.setPrototypeOf(connectionError, Prisma.PrismaClientInitializationError.prototype);

        prismaMock.candidate.create.mockRejectedValue(connectionError);

        await expect(addCandidate(validData)).rejects.toThrow(
            'No se pudo conectar con la base de datos'
        );
    });

    test('should provide clear error message for connection issues', async () => {
        const validData = {
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com'
        };

        const connectionError = new Prisma.PrismaClientInitializationError(
            'Connection timeout',
            '5.13.0'
        );
        
        // Make sure it's recognized as a PrismaClientInitializationError
        Object.setPrototypeOf(connectionError, Prisma.PrismaClientInitializationError.prototype);

        prismaMock.candidate.create.mockRejectedValue(connectionError);

        try {
            await addCandidate(validData);
            fail('Should have thrown an error');
        } catch (error: any) {
            expect(error.message).toContain('No se pudo conectar con la base de datos');
        }
    });
});

// =============================================================================
// UC-06: Insert Candidate with Partial Nested Data
// =============================================================================

describe('UC-06: Insert Candidate with Partial Nested Data', () => {
    test('should insert candidate with only educations (no work experience or CV)', async () => {
        const dataWithEducationOnly = {
            firstName: 'Maria',
            lastName: 'Garcia',
            email: 'maria@example.com',
            educations: [
                {
                    institution: 'Stanford',
                    title: 'MBA',
                    startDate: '2015-09-01',
                    endDate: '2017-06-15'
                }
            ]
        };

        const mockSavedCandidate = {
            id: 6,
            firstName: 'Maria',
            lastName: 'Garcia',
            email: 'maria@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        prismaMock.education.create.mockResolvedValue({} as any);

        const result = await addCandidate(dataWithEducationOnly);

        expect(result).toBeDefined();
        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.workExperience.create).not.toHaveBeenCalled();
        expect(prismaMock.resume.create).not.toHaveBeenCalled();
    });

    test('should insert candidate with only work experiences (no education or CV)', async () => {
        const dataWithWorkExperienceOnly = {
            firstName: 'Carlos',
            lastName: 'Lopez',
            email: 'carlos@example.com',
            workExperiences: [
                {
                    company: 'Google',
                    position: 'Software Engineer',
                    description: 'Backend development',
                    startDate: '2018-01-10',
                    endDate: '2020-05-20'
                }
            ]
        };

        const mockSavedCandidate = {
            id: 7,
            firstName: 'Carlos',
            lastName: 'Lopez',
            email: 'carlos@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        prismaMock.workExperience.create.mockResolvedValue({} as any);

        const result = await addCandidate(dataWithWorkExperienceOnly);

        expect(result).toBeDefined();
        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.create).not.toHaveBeenCalled();
        expect(prismaMock.workExperience.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.resume.create).not.toHaveBeenCalled();
    });

    test('should insert candidate with only CV (no education or work experience)', async () => {
        const dataWithCVOnly = {
            firstName: 'Ana',
            lastName: 'Martinez',
            email: 'ana@example.com',
            cv: {
                filePath: 'uploads/resume-ana.pdf',
                fileType: 'application/pdf'
            }
        };

        const mockSavedCandidate = {
            id: 8,
            firstName: 'Ana',
            lastName: 'Martinez',
            email: 'ana@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        prismaMock.resume.create.mockResolvedValue({} as any);

        const result = await addCandidate(dataWithCVOnly);

        expect(result).toBeDefined();
        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.create).not.toHaveBeenCalled();
        expect(prismaMock.workExperience.create).not.toHaveBeenCalled();
        expect(prismaMock.resume.create).toHaveBeenCalledTimes(1);
    });

    test('should handle empty CV object correctly', async () => {
        const dataWithEmptyCV = {
            firstName: 'Pedro',
            lastName: 'Sanchez',
            email: 'pedro@example.com',
            cv: {} // Empty object should not create resume
        };

        const mockSavedCandidate = {
            id: 9,
            firstName: 'Pedro',
            lastName: 'Sanchez',
            email: 'pedro@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);

        const result = await addCandidate(dataWithEmptyCV);

        expect(result).toBeDefined();
        expect(prismaMock.resume.create).not.toHaveBeenCalled();
    });
});

// =============================================================================
// UC-07: Partial Failure - Candidate Saved but Nested Entity Fails
// =============================================================================

describe('UC-07: Partial Failure - Candidate Saved but Nested Entity Fails', () => {
    test('should leave candidate in database if education save fails', async () => {
        const candidateData = {
            firstName: 'Pedro',
            lastName: 'Sanchez',
            email: 'pedro@example.com',
            educations: [
                {
                    institution: 'MIT',
                    title: 'Computer Science',
                    startDate: '2020-01-01'
                }
            ]
        };

        const mockSavedCandidate = {
            id: 10,
            firstName: 'Pedro',
            lastName: 'Sanchez',
            email: 'pedro@example.com',
            phone: null,
            address: null
        };

        // Candidate saves successfully
        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        
        // But education save fails
        const educationError = new Error('Foreign key constraint violation');
        prismaMock.education.create.mockRejectedValue(educationError);

        await expect(addCandidate(candidateData)).rejects.toThrow();

        // Verify candidate was created (this is the problem - no rollback)
        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.create).toHaveBeenCalledTimes(1);
    });

    test('should leave candidate in database if work experience save fails', async () => {
        const candidateData = {
            firstName: 'Laura',
            lastName: 'Gomez',
            email: 'laura@example.com',
            workExperiences: [
                {
                    company: 'TechCorp',
                    position: 'Developer',
                    startDate: '2020-01-01'
                }
            ]
        };

        const mockSavedCandidate = {
            id: 11,
            firstName: 'Laura',
            lastName: 'Gomez',
            email: 'laura@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        
        const workExpError = new Error('Database constraint violation');
        prismaMock.workExperience.create.mockRejectedValue(workExpError);

        await expect(addCandidate(candidateData)).rejects.toThrow();

        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.workExperience.create).toHaveBeenCalledTimes(1);
    });

    test('should leave candidate in database if resume save fails', async () => {
        const candidateData = {
            firstName: 'Miguel',
            lastName: 'Rodriguez',
            email: 'miguel@example.com',
            cv: {
                filePath: 'uploads/resume.pdf',
                fileType: 'application/pdf'
            }
        };

        const mockSavedCandidate = {
            id: 12,
            firstName: 'Miguel',
            lastName: 'Rodriguez',
            email: 'miguel@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        
        const resumeError = new Error('File system error');
        prismaMock.resume.create.mockRejectedValue(resumeError);

        await expect(addCandidate(candidateData)).rejects.toThrow();

        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.resume.create).toHaveBeenCalledTimes(1);
    });

    test('should fail on second education if first succeeds', async () => {
        const candidateData = {
            firstName: 'Sofia',
            lastName: 'Torres',
            email: 'sofia@example.com',
            educations: [
                {
                    institution: 'Harvard',
                    title: 'Law',
                    startDate: '2015-09-01'
                },
                {
                    institution: 'MIT',
                    title: 'Engineering',
                    startDate: '2018-09-01'
                }
            ]
        };

        const mockSavedCandidate = {
            id: 13,
            firstName: 'Sofia',
            lastName: 'Torres',
            email: 'sofia@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        
        // First education succeeds
        prismaMock.education.create
            .mockResolvedValueOnce({} as any)
            // Second education fails
            .mockRejectedValueOnce(new Error('Constraint violation'));

        await expect(addCandidate(candidateData)).rejects.toThrow();

        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.create).toHaveBeenCalledTimes(2);
    });

    test('should demonstrate orphaned candidate after nested entity failure', async () => {
        const candidateData = {
            firstName: 'Orphaned',
            lastName: 'Candidate',
            email: 'orphaned@example.com',
            educations: [
                {
                    institution: 'University',
                    title: 'Degree',
                    startDate: '2020-01-01'
                }
            ]
        };

        const mockSavedCandidate = {
            id: 999,
            firstName: 'Orphaned',
            lastName: 'Candidate',
            email: 'orphaned@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSavedCandidate as any);
        prismaMock.education.create.mockRejectedValue(new Error('Database error'));

        try {
            await addCandidate(candidateData);
            fail('Should have thrown an error');
        } catch (error) {
            // Candidate with id=999 is now in the database without education
            // This is the critical issue: no transaction rollback
            expect(prismaMock.candidate.create).toHaveBeenCalled();
            
            // Subsequent attempts with same email will fail due to unique constraint
            // even though the candidate is incomplete/invalid
        }
    });
});

// =============================================================================
// UC-08: Concurrent Duplicate Insertion Attempts
// =============================================================================

describe('UC-08: Concurrent Duplicate Insertion Attempts', () => {
    test('should handle concurrent insertion attempts with same email', async () => {
        const candidateData = {
            firstName: 'Concurrent',
            lastName: 'User',
            email: 'concurrent@example.com'
        };

        const mockSavedCandidate = {
            id: 14,
            firstName: 'Concurrent',
            lastName: 'User',
            email: 'concurrent@example.com',
            phone: null,
            address: null
        };

        // First request succeeds
        prismaMock.candidate.create.mockResolvedValueOnce(mockSavedCandidate as any);

        const firstResult = await addCandidate(candidateData);
        expect(firstResult.id).toBe(14);

        // Second concurrent request with same email fails
        const duplicateError = new Error('Unique constraint failed') as any;
        duplicateError.code = 'P2002';
        prismaMock.candidate.create.mockRejectedValueOnce(duplicateError);

        await expect(addCandidate(candidateData)).rejects.toThrow(
            'The email already exists in the database'
        );
    });

    test('should maintain database integrity with concurrent requests', async () => {
        const email = 'race-condition@example.com';
        
        const data1 = {
            firstName: 'First',
            lastName: 'Request',
            email: email
        };

        const data2 = {
            firstName: 'Second',
            lastName: 'Request',
            email: email
        };

        const mockSaved = {
            id: 15,
            firstName: 'First',
            lastName: 'Request',
            email: email,
            phone: null,
            address: null
        };

        // Simulate race condition: both reach validation, one wins at DB level
        prismaMock.candidate.create
            .mockResolvedValueOnce(mockSaved as any)
            .mockRejectedValueOnce(Object.assign(new Error(), { code: 'P2002' }));

        const result1 = await addCandidate(data1);
        expect(result1).toBeDefined();

        await expect(addCandidate(data2)).rejects.toThrow(
            'The email already exists in the database'
        );
    });

    test('should rely on database unique constraint for race condition protection', async () => {
        const sharedEmail = 'shared@example.com';
        
        // Test demonstrates that database unique constraint provides race condition protection
        // In a real scenario, both requests would pass validation simultaneously
        // but only one would succeed at the database level due to unique constraint
        
        const request1 = {
            firstName: 'Alice',
            lastName: 'Test',
            email: sharedEmail
        };

        const request2 = {
            firstName: 'Bob',
            lastName: 'Test',
            email: sharedEmail
        };

        // Setup: First call succeeds, second call fails with P2002
        prismaMock.candidate.create
            .mockResolvedValueOnce({
                id: 16,
                firstName: 'Alice',
                lastName: 'Test',
                email: sharedEmail,
                phone: null,
                address: null
            } as any)
            .mockRejectedValueOnce((() => {
                const error: any = new Error('Unique constraint failed');
                error.code = 'P2002';
                return error;
            })());

        // First request succeeds
        const result1 = await addCandidate(request1);
        expect(result1.id).toBe(16);

        // Second request with same email fails due to unique constraint
        await expect(addCandidate(request2)).rejects.toThrow('The email already exists');
        
        // This demonstrates that the database unique constraint prevents race conditions
        // Even if multiple requests pass validation simultaneously, only one can insert
    });
});

// =============================================================================
// Additional Edge Cases and Integration Scenarios
// =============================================================================

describe('Additional Edge Cases', () => {
    test('should handle null values appropriately', async () => {
        const dataWithNulls = {
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            phone: undefined,
            address: undefined
        };

        const mockSaved = {
            id: 17,
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSaved as any);

        const result = await addCandidate(dataWithNulls);
        expect(result.phone).toBeNull();
        expect(result.address).toBeNull();
    });

    test('should handle education with optional endDate', async () => {
        const dataWithOngoingEducation = {
            firstName: 'Student',
            lastName: 'Current',
            email: 'student@example.com',
            educations: [
                {
                    institution: 'University',
                    title: 'PhD',
                    startDate: '2022-09-01'
                    // No endDate - still studying
                }
            ]
        };

        const mockSaved = {
            id: 18,
            firstName: 'Student',
            lastName: 'Current',
            email: 'student@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSaved as any);
        prismaMock.education.create.mockResolvedValue({} as any);

        const result = await addCandidate(dataWithOngoingEducation);
        expect(result).toBeDefined();
        expect(prismaMock.education.create).toHaveBeenCalled();
    });

    test('should handle work experience with optional endDate', async () => {
        const dataWithCurrentJob = {
            firstName: 'Employee',
            lastName: 'Current',
            email: 'employee@example.com',
            workExperiences: [
                {
                    company: 'CurrentCorp',
                    position: 'Developer',
                    startDate: '2023-01-01'
                    // No endDate - still working
                }
            ]
        };

        const mockSaved = {
            id: 19,
            firstName: 'Employee',
            lastName: 'Current',
            email: 'employee@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSaved as any);
        prismaMock.workExperience.create.mockResolvedValue({} as any);

        const result = await addCandidate(dataWithCurrentJob);
        expect(result).toBeDefined();
        expect(prismaMock.workExperience.create).toHaveBeenCalled();
    });

    test('should handle empty arrays for educations and workExperiences', async () => {
        const dataWithEmptyArrays = {
            firstName: 'Empty',
            lastName: 'Arrays',
            email: 'empty@example.com',
            educations: [],
            workExperiences: []
        };

        const mockSaved = {
            id: 20,
            firstName: 'Empty',
            lastName: 'Arrays',
            email: 'empty@example.com',
            phone: null,
            address: null
        };

        prismaMock.candidate.create.mockResolvedValue(mockSaved as any);

        const result = await addCandidate(dataWithEmptyArrays);
        expect(result).toBeDefined();
        expect(prismaMock.education.create).not.toHaveBeenCalled();
        expect(prismaMock.workExperience.create).not.toHaveBeenCalled();
    });

    test('should propagate unknown database errors', async () => {
        const validData = {
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com'
        };

        const unknownError = new Error('Unknown database error') as any;
        unknownError.code = 'P9999'; // Unknown error code

        prismaMock.candidate.create.mockRejectedValue(unknownError);

        await expect(addCandidate(validData)).rejects.toThrow('Unknown database error');
    });
});
