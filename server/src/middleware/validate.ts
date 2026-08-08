// server/src/middleware/validate.ts
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod'; // 🚨 FIX 1: Use ZodSchema instead of AnyZodObject

export const validate = (schema: ZodSchema) => 
  (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // 🚨 FIX 2: Use .issues instead of .errors for standard Zod formatting
        return res.status(400).json({ error: 'Invalid input data', details: error.issues });
      }
      return res.status(500).json({ error: 'Internal server error' });
    }
  };