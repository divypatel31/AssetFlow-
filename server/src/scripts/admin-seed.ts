// server/src/scripts/admin-seed.ts
import { prisma } from '../lib/prisma'; // ADJUST THIS PATH to point to your actual prisma instance file
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

async function seedAdmin() {
  try {
    const email = 'admin@admin.com'; 
    const password = 'AdminPassword123!'; 
    
    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await prisma.employee.create({
      data: {
        name: 'Super Admin',
        email: email,
        passwordHash: hashedPassword,
        role: 'ADMIN',
        isActive: true
      }
    });

    console.log('✅ Super Admin created successfully:', admin.email);
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedAdmin();