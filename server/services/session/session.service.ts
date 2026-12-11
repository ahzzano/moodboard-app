import { Context, Effect, Layer } from "effect";
import { createAuthClient } from "better-auth/react";
import { AuthError } from "../auth/auth.errors";
import { Session } from "../auth/auth.types";

export class SessionService extends Context.Service<SessionService, {
    readonly getSession: Effect.Effect<Session, AuthError>
    readonly revokeSession: (sessionToken: string) => Effect.Effect<void, AuthError>
}>()("SessionService") { }

export const SessionServiceLive = Layer.effect(
    SessionService,
    Effect.gen(function* () {
        const client = createAuthClient({
            baseURL: 'http://localhost:3000'
        })

        return {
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
        }
    })
)
