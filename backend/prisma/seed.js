const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seeding...\n');

    // Clean up users only and keep only Super Admin
    console.log('🧹 Cleaning up users (preserving only super admin)...');
    // Delete all users first (we will recreate only the super admin)
    await prisma.user.deleteMany();
    console.log('✅ Users cleaned\n');

    // CREATE SUPER ADMIN
    console.log('👤 Creating Super Admin...');

    const hashedPassword = await bcrypt.hash(
        process.env.SUPER_ADMIN_PASSWORD || 'Admin@123',
        parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10
    );

    const superAdmin = await prisma.user.upsert({
        where: { email: process.env.SUPER_ADMIN_EMAIL || 'sujalchalke99@gmail.com' },
        update: {},
        create: {
            email: process.env.SUPER_ADMIN_EMAIL || 'sujalchalke99@gmail.com',
            empId: 99999,
            password: hashedPassword,
            name: process.env.SUPER_ADMIN_NAME || 'Super Admin',
            role: 'SUPER_ADMIN',
            isActive: true,
        },
    });

    console.log(`✅ Super Admin created: ${superAdmin.email}\n`);

    console.log('═══════════════════════════════════════════');
    console.log('✨ Super Admin seeding completed successfully!');
    console.log('═══════════════════════════════════════════\n');

    console.log('🔐 Super Admin Login Credentials:');
    console.log(`   Email: ${superAdmin.email}`);
    console.log(`   Password: (Configured via SUPER_ADMIN_PASSWORD in .env)\n`);
}

main()
    .catch((e) => {
        console.error('❌ Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
