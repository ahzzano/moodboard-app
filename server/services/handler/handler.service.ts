import { Context, Effect, Layer } from "effect";
import { toNextJsHandler } from "better-auth/next-js";
import { BetterAuth } from "../auth/auth.service";
import { AuthHandler } from "../auth/auth.types";

export class HandlerService extends Context.Service<HandlerService, {
    readonly nextJsHandler: Effect.Effect<AuthHandler>
}>()("HandlerService") { }

export const HandlerServiceLive = Layer.effect(
    HandlerService,
    Effect.gen(function* () {
        const { auth } = yield* BetterAuth

        return { nextJsHandler: Effect.succeed(toNextJsHandler(auth)) }
    })
)
