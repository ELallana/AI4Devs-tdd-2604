import { mockDeep } from 'jest-mock-extended';
import type { PrismaClient as PrismaClientType } from '@prisma/client';

export const prismaMock = mockDeep<PrismaClientType>();

export const PrismaClient = jest.fn(() => prismaMock);

// Export Prisma namespace for error classes
export const Prisma = {
    PrismaClientInitializationError: class PrismaClientInitializationError extends Error {
        constructor(message: string, public clientVersion: string) {
            super(message);
            this.name = 'PrismaClientInitializationError';
        }
    }
};
