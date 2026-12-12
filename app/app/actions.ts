"use server"

import { ServerAction } from "@/lib/server-action"
import { UserService } from "@/server/services/user/user.service"
import { Effect } from "effect"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { MoodboardService } from "@/server/services/moodboard/moodboard.service"
import { requireSession } from "@/server/services/auth/auth.middleware"

const toLogin = () => Effect.promise<never>(() => redirect("/login"))

export const SignOutAction = async () => ServerAction(
    Effect.gen(function* () {
        const requestHeaders = yield* Effect.promise(() => headers())
        yield* (yield* UserService).signOut(requestHeaders)
        return yield* toLogin()
    })
)

type CreateMoodboardState = { error: string } | null

export const CreateMoodboardAction = async (_prev: unknown, form: FormData): Promise<CreateMoodboardState> => ServerAction(
    Effect.gen(function* () {
        const session = yield* requireSession
        const name = String(form.get("name") ?? "").trim()
        if (!name) return { error: "Name is required" }

        const result: CreateMoodboardState = yield* (yield* MoodboardService).CreateMoodboard(session.user.id, { name }).pipe(
            Effect.map(() => null),
            Effect.catchTag("MoodboardNameTaken", () => Effect.succeed({ error: "Name already taken" }))
        )
        revalidatePath("/app")
        return result
    }).pipe(Effect.catchTag("Unauthenticated", toLogin))
)

export const DeleteMoodboardAction = async (form: FormData) => ServerAction(
    Effect.gen(function* () {
        const session = yield* requireSession
        const id = String(form.get("id") ?? "")
        yield* (yield* MoodboardService).DeleteMoodboard(id, session.user.id)
        revalidatePath("/app")
    }).pipe(Effect.catchTag("Unauthenticated", toLogin))
)
