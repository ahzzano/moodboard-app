import { Context, Effect, Layer } from "effect";
import { SqlClient } from "effect/sql/SqlClient";
import { MoodboardNameTaken, MoodboardNotFound } from "./moodboard.errors";
import { deleteMoodboard, insertMoodboard, selectMoodboardById, selectMoodboards } from "./moodboard.queries";
import { CreateMoodboardOptions, Moodboard } from "./moodboard.types";

export class MoodboardService extends Context.Service<MoodboardService, {
    readonly CreateMoodboard: (author: string, opts: CreateMoodboardOptions) => Effect.Effect<Moodboard, MoodboardNameTaken>
    readonly GetMoodboard: (id: string) => Effect.Effect<Moodboard, MoodboardNotFound>
    readonly GetMoodboards: () => Effect.Effect<ReadonlyArray<Moodboard>>
    // true if a board owned by `author` was deleted
    readonly DeleteMoodboard: (id: string, author: string) => Effect.Effect<boolean>
}>()("Moodboard Service") { }

export const MoodboardServiceLive = Layer.effect(
    MoodboardService,
    Effect.gen(function* () {
        const sql = yield* SqlClient

        return {
            CreateMoodboard: Effect.fn("MoodboardService.CreateMoodboard")(function* (author, { name }) {
                const rows = yield* insertMoodboard(name, author).pipe(
                    Effect.provideService(SqlClient, sql),
                    Effect.catchReason("SqlError", "UniqueViolation", (reason) =>
                        reason.constraint === "moodboard_name_key"
                            ? Effect.fail(new MoodboardNameTaken({ name }))
                            : Effect.die(reason)),
                    Effect.orDie
                )
                return rows[0]
            }),
            GetMoodboard: Effect.fn("MoodboardService.GetMoodboard")(function* (id) {
                const rows = yield* selectMoodboardById(id).pipe(
                    Effect.provideService(SqlClient, sql),
                    Effect.orDie
                )
                if (rows.length === 0) return yield* Effect.fail(new MoodboardNotFound({ id }))
                return rows[0]
            }),
            GetMoodboards: Effect.fn("MoodboardService.GetMoodboards")(function* () {
                return yield* selectMoodboards().pipe(
                    Effect.provideService(SqlClient, sql),
                    Effect.orDie
                )
            }),
            DeleteMoodboard: Effect.fn("MoodboardService.DeleteMoodboard")(function* (id, author) {
                const rows = yield* deleteMoodboard(id, author).pipe(
                    Effect.provideService(SqlClient, sql),
                    Effect.orDie
                )
                return rows.length > 0
            }),
        }
    })
)
