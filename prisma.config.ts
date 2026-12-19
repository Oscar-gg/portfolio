import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // The CLI (db push, migrate, studio) needs the direct, non-pooled connection.
    // Read through process.env so `prisma generate` also works without a database.
    url: process.env.DIRECT_URL,
  },
});
