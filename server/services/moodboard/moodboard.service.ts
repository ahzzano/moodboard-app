import { Context, Effect, Layer } from "effect";
import { SqlClient } from "effect/sql/SqlClient";
import { MoodboardNameTaken } from "./moodboard.errors";
import { CreateMoodboardOptions, Moodboard } from "./moodboard.types";

export class MoodboardService extends Context.Service<MoodboardService, {
    readonly CreateMoodboard: (author: string, opts: CreateMoodboardOptions) => Effect.Effect<Moodboard, MoodboardNameTaken>
    // true if a board owned by `author` was deleted
    readonly DeleteMoodboard: (id: string, author: string) => Effect.Effect<boolean>
}>()("Moodboard Service") { }

export const MoodboardServiceLive = Layer.effect(
    MoodboardService,
    Effect.gen(function* () {
        const sql = yield* SqlClient

        return {
            CreateMoodboard: (author, { name }) => sql<Moodboard>`
                INSERT INTO moodboard (name, author) VALUES (${name}, ${author})
                RETURNING id, name, author
            `.pipe(
                Effect.map((rows) => rows[0]),
                Effect.catch((e) => e.reason._tag === "UniqueViolation" && e.reason.constraint === "moodboard_name_key"
                    ? Effect.fail(new MoodboardNameTaken({ name }))
                    : Effect.die(e))
            ),
            DeleteMoodboard: (id, author) => sql`
                DELETE FROM moodboard WHERE id = ${id} AND author = ${author} RETURNING id
            `.pipe(
                Effect.map((rows) => rows.length > 0),
                Effect.orDie
            ),
        }
    })
)
