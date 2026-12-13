import { Config, Context, Effect, FileSystem, Layer, Option, Path } from "effect";
import { NodeServices } from "@effect/platform-node";
import { StorageKeyInvalid } from "./storage.errors";

export class StorageService extends Context.Service<StorageService, {
    readonly put: (key: string, data: Uint8Array) => Effect.Effect<void, StorageKeyInvalid>,
    readonly remove: (key: string) => Effect.Effect<void, StorageKeyInvalid>,
    // Path the browser can load the object from; the local impl expects a route to serve /storage/*.
    readonly url: (key: string) => Effect.Effect<string, StorageKeyInvalid>
}>()("StorageService") { }

export const StorageServiceLive = Layer.effect(
    StorageService,
    Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const path = yield* Path.Path
        const root = path.resolve(yield* Config.String("STORAGE_DIR").pipe(Config.withDefault(".storage")))

        // Keys are relative paths; anything escaping the root is rejected.
        const resolve = (key: string) =>
            Option.match(path.resolveWithin(root, key), {
                onNone: () => Effect.fail(new StorageKeyInvalid({ key })),
                onSome: Effect.succeed
            })

        return {
            put: Effect.fn("StorageService.put")(function* (key: string, data: Uint8Array) {
                const file = yield* resolve(key)
                yield* fs.makeDirectory(path.dirname(file), { recursive: true })
                yield* fs.writeFile(file, data)
            }, Effect.orDie),
            remove: Effect.fn("StorageService.remove")(function* (key: string) {
                const file = yield* resolve(key)
                yield* fs.remove(file, { force: true })
            }, Effect.orDie),
            url: Effect.fn("StorageService.url")(function* (key: string) {
                return `/storage/${path.relative(root, yield* resolve(key))}`
            })
        }
    })
).pipe(Layer.provide(NodeServices.layer))
