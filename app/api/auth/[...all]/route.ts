import { runtime } from "@/server/runtime";
import { AuthService } from "@/server/services/auth/auth.service";
import { Effect } from "effect";

const resolveHandlers = async () => {
    return await Effect.gen(function* () {
        const svc = yield* AuthService
        return yield* svc.nextJsHandler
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
