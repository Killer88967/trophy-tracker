import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Not env(): that throws when the variable is missing, which would break
    // `prisma generate` in postinstall on machines without a .env
    url: process.env.DATABASE_URL ?? "",
  },
});
