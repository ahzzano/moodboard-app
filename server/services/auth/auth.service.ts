import { Config, Context, Effect, Layer } from "effect";
import { betterAuth } from "better-auth";
import { Pool } from "pg"
import { nextCookies } from "better-auth/next-js";

export const createAuth = (database: Pool) =>
    betterAuth({
        database: database,
        emailAndPassword: {
            enabled: true
        },
        session: {
            expiresIn: 60 * 60 * 24 * 7,
            updateAge: 60 * 60 * 24
        },
        plugins: [nextCookies()]
    })

export class BetterAuth extends Context.Service<BetterAuth, {
    readonly auth: ReturnType<typeof createAuth>
}>()("BetterAuth") { }

export const BetterAuthLive = Layer.effect(
    BetterAuth,
    Effect.gen(function* () {
        const connectionString = yield* Config.String("DATABASE_URL")
        const pool = yield* Effect.acquireRelease(
            Effect.sync(() => new Pool({ connectionString })),
            (pool) => Effect.promise(() => pool.end())
        )

        return { auth: createAuth(pool) }
    })
)
