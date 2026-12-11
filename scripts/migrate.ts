// Usage: node --env-file=.env scripts/migrate.ts commit | rollback   (rollback undoes the latest one)
import { readdir } from "node:fs/promises"
import { Effect } from "effect"
import { SqlClient } from "effect/sql/SqlClient"
import { DatabaseLayer } from "../server/services/database/database.service.ts"
import { SqlError } from "effect/sql/SqlError"

const Direction = { Commit: "commit", Rollback: "rollback" } as const

type MigrationFile = {
    Commit: Effect.Effect<void, SqlError, SqlClient>,
    Rollback: Effect.Effect<void, SqlError, SqlClient>
}

const DIR = new URL("../server/migrations/", import.meta.url)
const loadFile = (id: string) => Effect.promise(() => import(new URL(id, DIR).href))

const setup = Effect.gen(function* () {
    const sql = yield* SqlClient
    yield* sql`CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY)`
    const applied = (yield* sql<{ id: string }>`SELECT id FROM schema_migrations`).map((r) => r.id)
    return applied
})

const commit = (applied: string[]) => Effect.gen(function* () {
    yield* Effect.promise(() => readdir(DIR))
        .pipe(
            Effect.flatMap((filenames) => Effect.filter(filenames, (name) => name.endsWith(".ts"))),
            Effect.flatMap((filenames) => Effect.filter(filenames, (name) => !name.startsWith("_"))),
            Effect.flatMap((filenames) => Effect.filter(filenames, (name) => !applied.includes(name))),
            Effect.map((filenames) => filenames.toSorted()),
            Effect.flatMap((filteredFilenames) => Effect.gen(function* () {
                return filteredFilenames.map((filename) => Effect.gen(function* () {
                    const migration: MigrationFile = yield* loadFile(filename)
                    return { id: filename, commit: migration.Commit }
                }))
            })),
            Effect.flatMap((commits) => Effect.forEach(commits, (rawCommit) => Effect.gen(function* () {
                const sql = yield* SqlClient
                const { commit, id } = yield* rawCommit

                yield* sql.withTransaction(Effect.andThen(
                    commit,
                    sql`INSERT INTO schema_migrations (id) values (${id})`
                ))
                console.log(`applied ${id}`)

                return id
            })))
        )
})

const rollback = (applied: string[]) => Effect.gen(function* () {
    const id = applied.toSorted().at(-1)
    if (id === undefined) {
        console.log("nothing to roll back")
        return
    }
    const sql = yield* SqlClient
    const migration: MigrationFile = yield* Effect.promise(() => import(new URL(id, DIR).href))

    yield* sql.withTransaction(Effect.andThen(
        migration.Rollback,
        sql`DELETE FROM schema_migrations WHERE id = ${id}`
    ))
    console.log(`rolled back ${id}`)
})

const program = (rawDirection: string) => Effect.gen(function* () {
    const appliedIds = yield* setup
    const direction = yield* Effect.gen(function* () {
        if (rawDirection === "commit") {
            return Direction.Commit
        }
        else if (rawDirection === "rollback") {
            return Direction.Rollback
        } else {
            yield* Effect.die("Unknown argument")
        }
    })

    if (direction == Direction.Commit) {
        yield* commit(appliedIds)
    } else {
        yield* rollback(appliedIds)
    }
})

await Effect.runPromise(program(process.argv[2] ?? "").pipe(Effect.provide(DatabaseLayer)))
