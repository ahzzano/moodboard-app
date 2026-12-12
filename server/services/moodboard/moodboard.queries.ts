import { Effect } from "effect";
import { SqlClient } from "effect/sql/SqlClient";
import { Moodboard } from "./moodboard.types";

export const insertMoodboard = Effect.fn("moodboard.insert")(function* (name: string, author: string) {
    const sql = yield* SqlClient
    return yield* sql<Moodboard>`
        INSERT INTO moodboard (name, author) VALUES (${name}, ${author})
        RETURNING id, name, author
    `
})

export const deleteMoodboard = Effect.fn("moodboard.delete")(function* (id: string, author: string) {
    const sql = yield* SqlClient
    return yield* sql`
        DELETE FROM moodboard WHERE id = ${id} AND author = ${author} RETURNING id
    `
})

export const selectMoodboards = Effect.fn("moodboard.select")(function* () {
    const sql = yield* SqlClient
    return yield* sql<Moodboard>`SELECT id, name, author FROM moodboard`
})

export const selectMoodboardById = Effect.fn("moodboard.selectById")(function* (id: string) {
    const sql = yield* SqlClient
    return yield* sql<Moodboard>`SELECT id, name, author FROM moodboard WHERE id = ${id}`
})
