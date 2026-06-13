import { PrismaClient } from '@prisma/client';
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';

// Create deep mock of Prisma Client
export const prismaMock = mockDeep<PrismaClient>();

// Reset mock before each test
beforeEach(() => {
    mockReset(prismaMock);
});

export default prismaMock;
