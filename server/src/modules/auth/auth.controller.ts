// server/src/modules/auth/auth.controller.ts
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../db';
import { AuthenticatedRequest } from '../../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_hackathon_key';

export const signup = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    const existingUser = await prisma.employee.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already in use' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Rule: Signup creates an Employee account only
    const newUser = await prisma.employee.create({
      data: {
        email,
        passwordHash,
        name,
        role: 'EMPLOYEE',
      },
    });

    res.status(201).json({ message: 'Account created successfully', userId: newUser.id });
  } catch (error) {
    res.status(500).json({ error: 'Server error during signup' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.employee.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid credentials or inactive account' });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, departmentId: user.departmentId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        departmentId: user.departmentId,
      },
    });
  } catch (error) {
    // 🚨 WE ADDED THIS LINE TO REVEAL THE REAL ERROR IN THE TERMINAL
    console.error("🚨 LOGIN CRASH REASON: ", error);

    res.status(500).json({ error: 'Server error during login' });
  }
};

// NEW: used by the frontend on page load to validate an existing session
// (protected by authenticateToken middleware — req.user is populated there)
export const me = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await prisma.employee.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        departmentId: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Account not found or inactive' });
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching profile' });
  }
};

// NEW: stub for now — hackathon scope doesn't include an email service yet.
// Always responds success so the frontend flow works end-to-end; wire up
// a real email/reset-token mechanism later if there's time.
export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  // Intentionally don't reveal whether the email exists (avoids account enumeration).
  console.log(`[forgotPassword] reset requested for: ${email}`);
  res.status(200).json({ message: 'If that email exists, a reset link has been sent.' });
};