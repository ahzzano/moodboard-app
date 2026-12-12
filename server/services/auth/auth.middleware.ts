import { Effect } from "effect"
import { SessionService } from "../session/session.service"
import { headers } from "next/headers"
import { Unauthenticated } from "@/lib/errors"

export const requireSession = Effect.gen(function* () {
    const h = yield* Effect.promise(() => headers())
    const session = yield* (yield* SessionService).getSession(h)
    return session ?? (yield* new Unauthenticated())
})
