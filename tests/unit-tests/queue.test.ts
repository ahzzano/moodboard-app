import { test, expect } from "@jest/globals";
import { Effect, ManagedRuntime } from "effect";
import { QueueService, QueueServiceLive } from "../../server/services/queue/queue.service";

test("runs jobs in FIFO order and drains on shutdown", async () => {
    const seen: unknown[] = [];
    const runtime = ManagedRuntime.make(QueueServiceLive);
    await runtime.runPromise(Effect.gen(function* () {
        const q = yield* QueueService;
        yield* q.handle("t", (p) => Effect.sync(() => { seen.push(p); }));
        yield* q.enqueue({ name: "t", payload: 1 });
        yield* q.enqueue({ name: "t", payload: 2 });
        yield* q.enqueue({ name: "t", payload: 3 });
    }));
    await runtime.dispose();
    expect(seen).toEqual([1, 2, 3]);
});

test("retries 3 times then drops, and keeps processing", async () => {
    let attempts = 0;
    const seen: unknown[] = [];
    const runtime = ManagedRuntime.make(QueueServiceLive);
    await runtime.runPromise(Effect.gen(function* () {
        const q = yield* QueueService;
        yield* q.handle("bad", () => Effect.suspend(() => { attempts++; return Effect.fail("boom"); }));
        yield* q.handle("ok", (p) => Effect.sync(() => { seen.push(p); }));
        yield* q.enqueue({ name: "bad", payload: null });
        yield* q.enqueue({ name: "ok", payload: "after" });
    }));
    await runtime.dispose();
    expect(attempts).toBe(4); // 1 try + 3 retries
    expect(seen).toEqual(["after"]);
});
