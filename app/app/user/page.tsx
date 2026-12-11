import { Suspense } from "react"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { ProfileForm } from "./profile-form"

async function SessionContent() {
    const session = await auth.api.getSession({ headers: await headers() })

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
