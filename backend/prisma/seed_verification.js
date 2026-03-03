const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding data...');

    // 1. Create Admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { username: 'admin' },
        update: {},
        create: {
            username: 'admin',
            passwordHash: adminPassword,
            role: 'ADMIN',
        },
    });

    // 2. Create User
    const userPassword = await bcrypt.hash('user123', 10);
    const user = await prisma.user.upsert({
        where: { username: 'jdoe' },
        update: {},
        create: {
            username: 'jdoe',
            passwordHash: userPassword,
            role: 'USER',
        },
    });

    // 3. Create Challenge
    const challenge = await prisma.challenge.create({
        data: {
            title: 'Haiku Generator',
            description: 'Write a prompt that generates a haiku about space.',
            adminId: admin.id,
            testCases: {
                create: [
                    { input: 'Space', expectedOutput: 'stars', weight: 1.0 },
                    { input: 'Moon', expectedOutput: 'night', weight: 1.0 },
                ],
            },
        },
    });

    console.log('Seeding complete.');
    console.log('Admin:', admin.username);
    console.log('User:', user.username);
    console.log('Challenge:', challenge.id);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
