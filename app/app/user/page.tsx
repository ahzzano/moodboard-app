import { Suspense } from "react"
import Link from "next/link"
import { ServerAction } from "@/lib/server-action"
import { SessionService } from "@/server/services/session/session.service"
import { Effect } from "effect"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { ProfileForm } from "./profile-form"

async function SessionContent() {
    const requestHeaders = await headers()
    const session = await ServerAction(
        Effect.gen(function* () {
            return yield* (yield* SessionService).getSession(requestHeaders)
        })
    )

    if (!session) redirect("/login")

    return (
        <div>
            <h1>Profile</h1>
            <Link href="/app">Back</Link>
            <ProfileForm name={session.user.name} image={session.user.image ?? null} />
        </div>
    )
}

export default function UserPage() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <SessionContent />
        </Suspense>
    )
}
