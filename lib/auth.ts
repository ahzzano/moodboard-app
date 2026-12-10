import { createAuth } from "@services/auth/auth.service";
import { Pool } from "pg";

export const auth = createAuth(new Pool({
    connectionString: process.env.DATABASE_URL
}))
