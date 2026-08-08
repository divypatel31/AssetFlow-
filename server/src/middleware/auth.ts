// server/src/middleware/auth.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface JwtPayload {
  id: string;
  userId?: string; // Optional for backward compatibility
  role: string;
  departmentId?: string | null;
}

// Extend Express Request type
export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // 🚨 SECURITY UPDATE: Read the token straight from the cookies
  const token = req.cookies?.token;

  if (!token) {
    return res.status(403).json({ error: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret") as JwtPayload;
    req.user = decoded;
    next();
  } catch (error: any) {
    console.error("JWT Verification Failed:", error.message, "| Token received:", token); 
    
    return res.status(403).json({ error: "Invalid or expired token." });
  }
};

// Role-based authorization middleware
export const requireRoles = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(403).json({ error: "Access denied. No user found." });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access denied. Insufficient permissions." });
    }

    next();
  };
};