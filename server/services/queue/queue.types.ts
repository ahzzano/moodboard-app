import type { Effect } from "effect";

export type Job = {
    readonly name: string
    readonly payload: unknown
}

export type JobHandler = (payload: unknown) => Effect.Effect<void, unknown>
