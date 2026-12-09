import { Config } from "effect";
import { PgClient } from '@effect/sql-pg'

export const DatabaseLayer = PgClient.layerConfig({
    url: Config.Redacted("DATABASE_URL"),
    ssl: Config.succeed(true)
})
