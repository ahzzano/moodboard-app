import { Context, Effect, Layer } from "effect"
import "@effect/sql/SqlClient"
import { AuthService } from "../auth/auth.service"
import { SessionError } from "./sessions.errors"
import { Session } from "./sessions.types"

export class SessionService extends Context.Service<SessionService, {
    readonly createSession: () => Effect.Effect<Session, SessionError, AuthService>,
    readonly revokeSession: (sessionToken: string) => Effect.Effect<void, SessionError, AuthService>
}>()("SessionService") { }

export const SessionServiceLive = Layer.succeed(SessionService, {
    createSession: () => Effect.gen(function* () {
        const auth = yield* AuthService
        const client = auth.client

        const sessionData = yield* Effect.gen(function* () {
            const session = yield* Effect.tryPromise({
                try: () => client.getSession(),
                catch: (e) => new SessionError({
                    cause: e instanceof Error ? e.message : "Failed to get session"
                })
            })

            if (session.error) {
                return yield* new SessionError({
                    cause: session.error.message ? session.error.message : "Unknown error"
                })
            }

            return session.data as unknown as Session
        })

        return sessionData

    }),
    revokeSession: (sessionToken: string) => Effect.gen(function* () {
        const auth = yield* AuthService
        const client = auth.client

        yield* Effect.gen(function* () {
            const revokedSession = yield* Effect.promise(() => client.revokeSession({
                token: sessionToken
            }))

            if (revokedSession.error) {
                return yield* new SessionError({
                    cause: revokedSession.error.message ? revokedSession.error.message : "Unknown error"
                })
            }
        })

    })

})
