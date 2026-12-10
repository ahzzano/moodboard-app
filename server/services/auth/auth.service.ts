import { Config, Context, Effect, Layer } from "effect";
import { betterAuth } from "better-auth";
import { Pool } from "pg"
import { createAuthClient } from "better-auth/react";
import { nextCookies, toNextJsHandler } from "better-auth/next-js";
import { isAPIError } from "better-auth/api";
import { AuthError, AuthRejected } from "./auth.errors";
import { Session, AuthHandler, SignInOptions, SignUpOptions, SignInResult, SignUpResult } from "./auth.types";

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

// better-auth rejections (bad password, duplicate email, ...) are APIErrors; anything else is a real bug.
const callAuth = <A>(run: () => Promise<A>) =>
    Effect.tryPromise({ try: run, catch: (e) => e }).pipe(
        Effect.catch((e) => isAPIError(e)
            ? Effect.fail(new AuthRejected({ cause: e.body?.message ?? e.message }))
            : Effect.die(e))
    )

export class AuthService extends Context.Service<AuthService, {
    readonly getSession: Effect.Effect<Session, AuthError>
    readonly revokeSession: (sessionToken: string) => Effect.Effect<void, AuthError>
    readonly nextJsHandler: Effect.Effect<AuthHandler>
    readonly signIn: (signInOptions: SignInOptions) => Effect.Effect<SignInResult, AuthRejected>,
    readonly signUp: (signUpOptions: SignUpOptions) => Effect.Effect<SignUpResult, AuthRejected>,
    readonly signOut: (headers: Headers) => Effect.Effect<boolean>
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

                // SAFETY: unchecked cast, better-auth returns { session, user } here; fix the shape before relying on getSession.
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
            }),
            signIn: (signInOptions: SignInOptions) => Effect.gen(function* () {
                return yield* callAuth(() => auth.api.signInEmail({
                    body: signInOptions,
                }))
            }),
            signUp: (signUpOptions: SignUpOptions) => Effect.gen(function* () {
                return yield* callAuth(() => auth.api.signUpEmail({
                    body: signUpOptions,
                }))
            }),
            signOut: (headers: Headers) => Effect.gen(function* () {
                const result = yield* Effect.promise(() => auth.api.signOut({ headers }))
                return result.success
            })

        }
    })
)
