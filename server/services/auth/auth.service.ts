import { Config, Context, Effect, Layer } from "effect";
import { betterAuth } from "better-auth";
import { Pool } from "pg"
import { createAuthClient } from "better-auth/react";

export const createAuth = (database: Pool) =>
    betterAuth({
        database: database,
        emailAndPassword: {
            enabled: true
        },
        session: {
            expiresIn: 60 * 60 * 24 * 7,
            updateAge: 60 * 60 * 24
        }
    })

type BetterAuthInstance = ReturnType<typeof createAuth>
type BetterAuthClient = ReturnType<typeof createAuthClient>

export class AuthService extends Context.Service<AuthService, {
    readonly auth: BetterAuthInstance
    readonly client: BetterAuthClient
}>()("AuthService") { }

export const AuthServiceLive = Layer.effect(
    AuthService,
    Effect.gen(function* () {
        const connectionString = yield* Config.String("DATABASE_URL")
        const pool = yield* Effect.acquireRelease(
            Effect.sync(() => new Pool({ connectionString })),
            (pool) => Effect.promise(() => pool.end())
        )

        const auth = createAuth(pool)

        const client = createAuthClient({
            baseURL: 'http://localhost:3000'
        })

        return {
            auth,
            client
        }
    })
)
