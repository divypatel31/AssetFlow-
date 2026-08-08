// server/src/scripts/admin-seed.ts

// 1. Load env variables FIRST, before importing anything else
import 'dotenv/config'; 

// 2. Now import the rest of your modules
import bcrypt from 'bcrypt';
import { prisma } from '../modules/db';

async function seedAdmin() {
  try {
    const email = 'admin@gmail.com'; 
    const password = 'Admin123!'; 
    
    // Check for an existing admin first to prevent crash
    const existingAdmin = await prisma.employee.findUnique({
      where: { email: email },
    });

    if (existingAdmin) {
      console.log('⚠️ Super Admin account already exists for:', existingAdmin.email);
      return; 
    }
    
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