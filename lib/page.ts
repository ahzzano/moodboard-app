import { runtime } from "@/server/runtime";
import { Cause, Effect, Exit, ManagedRuntime, Option } from "effect";
import { forbidden, redirect } from "next/navigation";

type RuntimeDeps = ManagedRuntime.ManagedRuntime.Services<typeof runtime>
type Handlers = Record<string, () => never>

const defaultHandlers: Handlers = {
    Unauthenticated: () => redirect('/login'),
    Forbidden: forbidden
}

// A should be the JSX Page
export async function Page<A, E extends { _tag: string }>(
    effectFn: Effect.Effect<A, E, RuntimeDeps>,
    errorHandlers: Handlers
) {
    return Effect.gen(function* () {
        const handlers = { ...defaultHandlers, ...errorHandlers }
        const exit = yield* Effect.exit(effectFn)

        if (Exit.isSuccess(exit)) return exit.value

        const cause = exit.cause
        const err = Option.getOrUndefined(Cause.findErrorOption(cause))

        if (err) {
            const tag = err._tag
            const handler = handlers[tag]
            if (handler) {
                handler()
                return
            }
        }

        throw Cause.squash(cause)
    }).pipe(
        runtime.runPromise
    )

}
