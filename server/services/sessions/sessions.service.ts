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
        return yield* auth.getSession.pipe(
            Effect.catchTag("AuthError", (error) => new SessionError({
                cause: error.cause
            }))
        )
    }),
    revokeSession: (sessionToken: string) => Effect.gen(function* () {
        const auth = yield* AuthService
        return yield* auth.revokeSession(sessionToken).pipe(
            Effect.catchTag("AuthError", (error) => new SessionError({
                cause: error.cause
            }))
        )
    })
})
