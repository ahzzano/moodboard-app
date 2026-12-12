import { Suspense } from "react"
import Link from "next/link"
import { Effect } from "effect"
import { Page } from "@/lib/page"
import { requireSession } from "@/server/services/auth/auth.middleware"
import { ProfileForm } from "./profile-form"

const SessionContent = () => Page(Effect.gen(function* () {
    const session = yield* requireSession

    return (
        <div>
            <h1>Profile</h1>
            <Link href="/app">Back</Link>
            <ProfileForm name={session.user.name} image={session.user.image ?? null} />
        </div>
    )
}), {})

export default function UserPage() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <SessionContent />
        </Suspense>
    )
}
