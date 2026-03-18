import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Next.js patches fetch. A cached query to Neon closes the sign-in request.
neonConfig.fetchFunction = (input: RequestInfo | URL, init?: RequestInit) => {
   return fetch(input, { ...init, cache: "no-store" });
};

const databaseUrl = process.env.DATABASE_URL ?? "postgresql://placeholder@localhost/officeslot";

export const db = drizzle(neon(databaseUrl), { schema });
