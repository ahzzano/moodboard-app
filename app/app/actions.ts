"use server"

import { ServerAction } from "@/lib/server-action"
import { UserService } from "@/server/services/user/user.service"
import { Effect } from "effect"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { SessionService } from "@/server/services/session/session.service"
import { MoodboardService } from "@/server/services/moodboard/moodboard.service"
import { requireSession } from "@/server/services/auth/auth.middleware"

export const SignOutAction = async () => {
    const requestHeaders = await headers()
    await ServerAction(
        Effect.gen(function* () {
            const svc = yield* UserService
            return yield* svc.signOut(requestHeaders)
        })
    )
    redirect("/login")
}

type CreateMoodboardState = { error: string } | null

export const CreateMoodboardAction = async (_prev: unknown, form: FormData): Promise<CreateMoodboardState> => {
    const requestHeaders = await headers()
    const name = String(form.get("name") ?? "").trim()

    const result = await ServerAction(
        Effect.gen(function* () {
            const session = yield* (yield* SessionService).getSession(requestHeaders)
            if (!session) return "unauthenticated" as const
            if (!name) return { error: "Name is required" }

            return yield* (yield* MoodboardService).CreateMoodboard(session.user.id, { name }).pipe(
                Effect.map(() => null),
                Effect.catchTag("MoodboardNameTaken", () => Effect.succeed({ error: "Name already taken" }))
            )
        })
    )
    if (result === "unauthenticated") redirect("/login")
    revalidatePath("/app")
    return result
}

export const DeleteMoodboardAction = async (form: FormData) => {
    const requestHeaders = await headers()
    const id = String(form.get("id") ?? "")

    const authenticated = await ServerAction(
        Effect.gen(function* () {
            const session = yield* (yield* SessionService).getSession(requestHeaders)
            if (!session) return false
            yield* (yield* MoodboardService).DeleteMoodboard(id, session.user.id)
            return true
        })
    )
    if (!authenticated) redirect("/login")
    revalidatePath("/app")
}
