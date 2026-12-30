import type { PoolConfig } from "pg";

// Shared by the app and the seed script so both connect the same way.
export function databaseConfig(): PoolConfig {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString || !/^postgres(ql)?:\/\//.test(connectionString)) {
    throw new Error("DATABASE_URL must be a Postgres connection string. See .env.example.");
  }
  const host = new URL(connectionString).hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1";
  return {
    connectionString,
    // Each serverless instance opens its own pool, so keep it small.
    max: 5,
    // Encrypts the connection. Supabase signs with its own CA, which Node does
    // not trust by default, so the certificate itself is not verified.
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
  };
}
