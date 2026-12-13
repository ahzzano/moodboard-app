import { Effect } from "effect"
import { SqlClient } from "effect/sql/SqlClient"

export const Commit = Effect.gen(function* () {
    const sql = yield* SqlClient
    yield* sql`
        CREATE TABLE element (
            id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
            moodboard uuid NOT NULL REFERENCES moodboard (id) ON DELETE CASCADE,
            type text NOT NULL CHECK (type IN ('image', 'text', 'color', 'link')),
            content jsonb NOT NULL,
            x real NOT NULL DEFAULT 0,
            y real NOT NULL DEFAULT 0,
            width real,
            height real,
            z integer NOT NULL DEFAULT 0,
            created_at timestamptz NOT NULL DEFAULT now()
        )
    `
    yield* sql`CREATE INDEX element_moodboard_idx ON element (moodboard)`
})

export const Rollback = Effect.gen(function* () {
    const sql = yield* SqlClient
    yield* sql`DROP TABLE element`
})
