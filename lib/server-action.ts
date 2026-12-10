import { runtime } from "@/server/runtime"
import { Cause, Effect, Exit, ManagedRuntime } from "effect"

// Server Action is simply a function
type RuntimeDeps = ManagedRuntime.ManagedRuntime.Services<typeof runtime>

export async function ServerAction<A>(
    effectFn: Effect.Effect<A, never, RuntimeDeps>
) {
    const exit = await runtime.runPromiseExit(effectFn)
    if (Exit.isFailure(exit)) throw Cause.squash(exit.cause)
    return exit.value
}
