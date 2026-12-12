import { Context, Effect, Layer } from "effect";
import { createAuthClient } from "better-auth/react";
import { AuthError } from "../auth/auth.errors";
import { SessionResult } from "../auth/auth.types";
import { BetterAuth } from "../auth/auth.service";

export class SessionService extends Context.Service<SessionService, {
    // null when the request has no valid session
    readonly getSession: (headers: Headers) => Effect.Effect<SessionResult | null>
    readonly revokeSession: (sessionToken: string) => Effect.Effect<void, AuthError>
}>()("SessionService") { }

export const SessionServiceLive = Layer.effect(
    SessionService,
    Effect.gen(function* () {
        const { auth } = yield* BetterAuth
        const client = createAuthClient({
            baseURL: 'http://localhost:3000'
        })

        return {
            getSession: (headers: Headers) => Effect.promise(() => auth.api.getSession({ headers })),
            revokeSession: Effect.fn("SessionService.revokeSession")(function* (sessionToken: string) {
                const session = yield* Effect.promise(() => client.revokeSession({
                    token: sessionToken
                }))

                if (session.error) {
                    return yield* new AuthError({
                        cause: session.error.message ? session.error.message : "Unknown Error"

                    })
                }
            }),
        }
    })
)
