// Copy to `NNNN_describe_change.ts` (zero-padded, applied in filename order).
// Files starting with `_` are ignored by scripts/migrate.ts.
import { Effect } from "effect"
import { SqlClient } from "effect/sql/SqlClient"

export const Commit = Effect.gen(function* () {
    const sql = yield* SqlClient
    yield* sql`
        CREATE TABLE moodboard (
            id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
            name text NOT NULL,
            author text NOT NULL REFERENCES "user" (id) ON DELETE CASCADE
        )
    `
})

export const Rollback = Effect.gen(function* () {
    const sql = yield* SqlClient
    yield* sql`DROP TABLE moodboard`
})
