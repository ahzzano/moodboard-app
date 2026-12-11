import { Suspense } from "react"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { SignOutAction } from "./actions"

async function SessionContent() {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session) redirect("/login")

    return (
        <div>
            <p>Signed in as: {session.user.name}</p>
            <Link href="/app/user">Profile</Link>
            <form action={SignOutAction}>
                <button type="submit">Log out</button>
            </form>
        </div>
    )
}

export default function AppPage() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <SessionContent />
        </Suspense>
    )
}
