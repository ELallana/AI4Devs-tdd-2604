import { PrismaClient } from '@prisma/client';
import { mockDeep, DeepMockProxy } from 'jest-mock-extended';

// Export the mock to be used in tests
export type MockPrisma = DeepMockProxy<PrismaClient>;
export const prismaMock = mockDeep<PrismaClient>() as MockPrisma;

// Make sure all Prisma methods return proper mock values
prismaMock.candidate.create.mockImplementation(async (args: any) => {
    return {
        id: 1,
        ...args.data,
    } as any;
});

prismaMock.education.create.mockImplementation(async (args: any) => {
    return {
        id: 1,
        ...args.data,
    } as any;
});

prismaMock.workExperience.create.mockImplementation(async (args: any) => {
    return {
        id: 1,
        ...args.data,
    } as any;
});

prismaMock.resume.create.mockImplementation(async (args: any) => {
    return {
        id: 1,
        ...args.data,
        uploadDate: new Date(),
    } as any;
});
