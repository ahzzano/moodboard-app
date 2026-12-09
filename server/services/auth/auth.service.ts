import { Config, Context, Effect, Layer } from "effect";
import { betterAuth } from "better-auth";
import { Pool } from "pg"
import { createAuthClient } from "better-auth/react";
import { toNextJsHandler } from "better-auth/next-js";
import { Session } from "../sessions/sessions.types";
import { AuthError } from "./auth.errors";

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

type Handler = (request: Request) => Promise<Response>
type AuthHandler = {
    GET: Handler
    POST: Handler
    PATCH: Handler
    PUT: Handler
    DELETE: Handler
}

export class AuthService extends Context.Service<AuthService, {
    readonly getSession: Effect.Effect<Session, AuthError>
    readonly revokeSession: (sessionToken: string) => Effect.Effect<void, AuthError>
    readonly nextJsHandler: Effect.Effect<AuthHandler>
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

        const authHandler = toNextJsHandler(auth)

        return {
            nextJsHandler: Effect.succeed(authHandler),
            getSession: Effect.gen(function* () {
                const session = yield* Effect.tryPromise({
                    try: () => client.getSession(),
                    catch: (e) => new AuthError({
                        cause: e instanceof Error ? e.message : "Failed to get session"
                    })
                })

                if (session.error) {
                    return yield* new AuthError({
                        cause: session.error.message ? session.error.message : "Unknown error"
                    })
                }

                return session.data as unknown as Session

            }),
            revokeSession: (sessionToken: string) => Effect.gen(function* () {
                yield Effect.gen(function* () {
                    const session = yield* Effect.promise(() => client.revokeSession({
                        token: sessionToken
                    }))

                    if (session.error) {
                        return yield* new AuthError({
                            cause: session.error.message ? session.error.message : "Unknown Error"

                        })
                    }

                })
            })
        }
    })
)
