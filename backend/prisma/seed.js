const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seeding...\n');

    // Clean up database
    console.log('🧹 Cleaning up database...');
    await prisma.ticketHistory.deleteMany();
    await prisma.ticket.deleteMany();
    await prisma.category.deleteMany();
    await prisma.assetHistory.deleteMany();
    await prisma.asset.deleteMany();
    await prisma.assetCategory.deleteMany();
    await prisma.user.deleteMany();
    await prisma.department.deleteMany();
    console.log('✅ Database cleaned\n');

    // ============================================
    // 1. CREATE SUPER ADMIN
    // ============================================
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

    // ============================================
    // 2. CREATE DEPARTMENTS
    // ============================================
    console.log('🏢 Creating Departments...');

    const itDept = await prisma.department.create({
        data: {
            name: 'IT Department',
            description: 'Information Technology and Systems',
            isActive: true,
        },
    });

    const opsDept = await prisma.department.create({
        data: {
            name: 'Operations Department',
            description: 'Grid Operations and Management',
            isActive: true,
        },
    });

    const maintDept = await prisma.department.create({
        data: {
            name: 'Maintenance Department',
            description: 'Equipment and Facility Maintenance',
            isActive: true,
        },
    });

    console.log(`✅ Created 3 departments\n`);

    // ============================================
    // 3. CREATE CATEGORIES
    // ============================================
    console.log('📂 Creating Categories...');

    // IT Department Categories
    await prisma.category.createMany({
        data: [
            {
                name: 'Hardware Issue',
                description: 'Computer, printer, and hardware problems',
                departmentId: itDept.id,
            },
            {
                name: 'Software Issue',
                description: 'Software installation and configuration',
                departmentId: itDept.id,
            },
            {
                name: 'Network Problem',
                description: 'Network connectivity and access issues',
                departmentId: itDept.id,
            },
        ],
    });

    // Operations Department Categories
    await prisma.category.createMany({
        data: [
            {
                name: 'Process Issue',
                description: 'Operational process and workflow issues',
                departmentId: opsDept.id,
            },
            {
                name: 'Documentation Request',
                description: 'Documentation and reporting requests',
                departmentId: opsDept.id,
            },
            {
                name: 'Training Request',
                description: 'Training and knowledge transfer requests',
                departmentId: opsDept.id,
            },
        ],
    });

    // Maintenance Department Categories
    await prisma.category.createMany({
        data: [
            {
                name: 'Equipment Failure',
                description: 'Equipment breakdown and failures',
                departmentId: maintDept.id,
            },
            {
                name: 'Preventive Maintenance',
                description: 'Scheduled preventive maintenance',
                departmentId: maintDept.id,
            },
            {
                name: 'Facility Issue',
                description: 'Building and facility related issues',
                departmentId: maintDept.id,
            },
        ],
    });

    console.log(`✅ Created 9 categories (3 per department)\n`);

    // ============================================
    // SUMMARY
    // ============================================
    console.log('═══════════════════════════════════════════');
    console.log('✨ Production Database seeding completed successfully!');
    console.log('═══════════════════════════════════════════\n');

    console.log('📊 Summary:');
    console.log(`   • 1 Super Admin: ${superAdmin.email}`);
    console.log(`   • 3 Default Departments: IT, Operations, Maintenance`);
    console.log(`   • 9 Default Categories (3 per department)\n`);

    console.log('🔐 Super Admin Login Credentials:');
    console.log(`   Email: ${superAdmin.email}`);
    console.log(`   Password: (Configured via SUPER_ADMIN_PASSWORD in .env)\n`);
    console.log('⚠️  IMPORTANT: Keep your .env file secure in production!\n');
}

main()
    .catch((e) => {
        console.error('❌ Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
