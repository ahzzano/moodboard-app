"use server"

import { ServerAction } from "@/lib/server-action"
import { UserService } from "@/server/services/user/user.service"
import { Effect } from "effect"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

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
