import { Effect } from "effect"
import { SqlClient } from "effect/sql/SqlClient"

export const Commit = Effect.gen(function* () {
    const sql = yield* SqlClient
    yield* sql`ALTER TABLE moodboard ADD CONSTRAINT moodboard_name_key UNIQUE (name)`
})

export const Rollback = Effect.gen(function* () {
    const sql = yield* SqlClient
    yield* sql`ALTER TABLE moodboard DROP CONSTRAINT moodboard_name_key`
})
