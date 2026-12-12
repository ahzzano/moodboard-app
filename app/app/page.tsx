import { Suspense } from "react"
import Link from "next/link"
import { SignOutAction, DeleteMoodboardAction } from "./actions"
import { MoodboardService } from "@/server/services/moodboard/moodboard.service"
import { Effect } from "effect"
import { CreateMoodboardForm } from "./create-moodboard-form"
import { Page } from "@/lib/page"
import { requireSession } from "@/server/services/auth/auth.middleware"

const SessionContent = () => Page(Effect.gen(function* () {
    const session = yield* requireSession
    const moodboardService = yield* MoodboardService
    const moodboards = yield* moodboardService.GetMoodboards()

    return (
        <div>
            <p>Signed in as: {session.user.name}</p>
            <Link href="/app/user">Profile</Link>
            <form action={SignOutAction}>
                <button type="submit">Log out</button>
            </form>

            <h2>Moodboards</h2>
            <CreateMoodboardForm />
            {moodboards.length === 0 && <p>No moodboards yet.</p>}
            <ul>
                {moodboards.map((m) => (
                    <li key={m.id}>
                        <Link href={`/app/moodboard/${m.id}`}>{m.name}</Link>
                        {m.author === session.user.id && (
                            <form action={DeleteMoodboardAction}>
                                <input type="hidden" name="id" value={m.id} />
                                <button type="submit">Delete</button>
                            </form>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    )

}), {})

export default function AppPage() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <SessionContent />
        </Suspense>
    )
}
