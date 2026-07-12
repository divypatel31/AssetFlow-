import { defineConfig } from "@prisma/config";
import dotenv from "dotenv";

// Explicitly load the .env file
dotenv.config();

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Read directly from the process environment
    url: process.env.DATABASE_URL,
  }
});