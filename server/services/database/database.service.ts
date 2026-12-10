import { Config } from "effect";
import { PgClient } from '@effect/sql-pg'

export const DatabaseLayer = PgClient.layerConfig({
    url: Config.Redacted("DATABASE_URL"),
    // Neon requires SSL; CI's plain Postgres container sets DATABASE_SSL=false.
    ssl: Config.Boolean("DATABASE_SSL").pipe(Config.withDefault(true))
})
