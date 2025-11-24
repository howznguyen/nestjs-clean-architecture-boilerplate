import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Create Business Interests
  console.log('📌 Creating business interests...');
  const businessInterests = [
    { name: 'AI', slug: 'ai' },
    { name: 'Legal', slug: 'legal' },
    { name: 'Finance', slug: 'finance' },
    { name: 'Real Estate', slug: 'real-estate' },
    { name: 'Healthcare', slug: 'healthcare' },
    { name: 'Technology', slug: 'technology' },
    { name: 'Marketing', slug: 'marketing' },
    { name: 'E-commerce', slug: 'e-commerce' },
    { name: 'Consulting', slug: 'consulting' },
    { name: 'Manufacturing', slug: 'manufacturing' },
  ];

  for (const interest of businessInterests) {
    await prisma.businessInterest.upsert({
      where: { slug: interest.slug },
      update: {},
      create: interest,
    });
  }
  console.log(`✅ Created ${businessInterests.length} business interests`);

  // 2. Create Default Admin User
  console.log('👤 Creating default admin user...');
  const hashedPassword = await bcrypt.hash('Admin@123456', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@5thfloor.com' },
    update: {},
    create: {
      email: 'admin@5thfloor.com',
      username: 'admin',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });
  console.log(`✅ Created admin user: ${adminUser.email} (password: Admin@123456)`);

  // 3. Create Default Invite Code
  console.log('🎟️  Creating default invite code...');
  const inviteCode = await prisma.inviteCode.upsert({
    where: { code: '5THFLOOR-WELCOME' },
    update: {},
    create: {
      code: '5THFLOOR-WELCOME',
      status: 'ACTIVE',
      maxUses: 1,
      currentUses: 0,
      expiresAt: null, // No expiration
      createdById: adminUser.id,
    },
  });
  console.log(`✅ Created invite code: ${inviteCode.code}`);

  // 4. Create Additional Invite Codes for Testing
  console.log('🎟️  Creating additional test invite codes...');
  const testInviteCodes = [
    {
      code: '5THFLOOR-TEST01',
      status: 'ACTIVE',
      maxUses: 1,
      currentUses: 0,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Expires in 30 days
      createdById: adminUser.id,
    },
    {
      code: '5THFLOOR-TEST02',
      status: 'ACTIVE',
      maxUses: 1,
      currentUses: 0,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdById: adminUser.id,
    },
    {
      code: '5THFLOOR-TEST03',
      status: 'ACTIVE',
      maxUses: 5, // Multi-use code for testing
      currentUses: 0,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdById: adminUser.id,
    },
  ];

  for (const code of testInviteCodes) {
    await prisma.inviteCode.upsert({
      where: { code: code.code },
      update: {},
      create: code,
    });
  }
  console.log(`✅ Created ${testInviteCodes.length} test invite codes`);

  console.log('✅ Seed completed successfully!');
  console.log('\n📋 Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📌 Business Interests: ${businessInterests.length}`);
  console.log(`👤 Admin User: admin@5thfloor.com (password: Admin@123456)`);
  console.log(`🎟️  Invite Codes: 4 (1 permanent + 3 test codes)`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n🎟️  Available Invite Codes:');
  console.log('  1. 5THFLOOR-WELCOME (no expiration, single-use)');
  console.log('  2. 5THFLOOR-TEST01 (expires in 30 days, single-use)');
  console.log('  3. 5THFLOOR-TEST02 (expires in 30 days, single-use)');
  console.log('  4. 5THFLOOR-TEST03 (expires in 30 days, multi-use: 5 times)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
