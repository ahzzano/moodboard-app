import { runtime } from "@/server/runtime";
import { AuthService } from "@/server/services/auth/auth.service";
import { toNextJsHandler } from "better-auth/next-js";
import { Effect } from "effect";

const resolveHandlers = async () => {
    return await Effect.gen(function* () {
        const svc = yield* AuthService
        const auth = svc.auth
        return toNextJsHandler(auth)
    }).pipe(
        runtime.runPromise
    )
}

export const GET = async (req: Request) => {
    const handlers = await resolveHandlers()
    return handlers.GET(req)
}

export const POST = async (req: Request) => {
    const handlers = await resolveHandlers()
    return handlers.POST(req)
}
