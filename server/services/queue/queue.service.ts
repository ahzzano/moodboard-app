import { Cause, Context, Duration, Effect, Fiber, Layer, Queue, Schedule } from "effect";
import type { Job, JobHandler } from "./queue.types";

const MAX_RETRIES = 3
const DRAIN_TIMEOUT = Duration.seconds(5)

export class QueueService extends Context.Service<QueueService, {
    readonly enqueue: (job: Job) => Effect.Effect<void>,
    readonly handle: (name: string, handler: JobHandler) => Effect.Effect<void>
}>()("QueueService") { }

// In-memory, FIFO, one job at a time. Failed jobs are retried, then logged and dropped.
export const QueueServiceLive = Layer.effect(
    QueueService,
    Effect.gen(function* () {
        const queue = yield* Queue.unbounded<Job, Cause.Done>()
        const handlers = new Map<string, JobHandler>()

        const run = Effect.fn("QueueService.run")(function* (job: Job) {
            const handler = handlers.get(job.name)
            if (!handler) return yield* Effect.logError(`No handler for job "${job.name}", dropping`)
            yield* handler(job.payload).pipe(
                Effect.retry({ times: MAX_RETRIES, schedule: Schedule.exponential("100 millis") }),
                Effect.catchCause((cause) => Effect.logError(`Job "${job.name}" failed, dropping`, cause))
            )
        })

        const worker = yield* Effect.forkScoped(
            Effect.forever(Queue.take(queue).pipe(Effect.flatMap(run))).pipe(
                Effect.catchTag("Done", () => Effect.void) // queue ended and drained
            )
        )

        // On shutdown: stop accepting jobs, let the worker drain, give up after DRAIN_TIMEOUT.
        yield* Effect.addFinalizer(() => Queue.end(queue).pipe(
            Effect.andThen(Fiber.await(worker)),
            Effect.timeoutOption(DRAIN_TIMEOUT),
            Effect.flatMap((drained) => drained._tag === "None"
                ? Effect.logError("Queue did not drain in time, dropping remaining jobs")
                : Effect.void)
        ))

        return {
            enqueue: (job: Job) => Queue.offer(queue, job).pipe(Effect.asVoid),
            handle: (name: string, handler: JobHandler) => Effect.sync(() => { handlers.set(name, handler) })
        }
    })
)
