import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Effect, Schema } from "effect"
import { MoodboardService } from "@/server/services/moodboard/moodboard.service"
import { Page } from "@/lib/page"
import { requireSession } from "@/server/services/auth/auth.middleware"
import { MoodboardNotFound } from "@/server/services/moodboard/moodboard.errors"

const paramsSchema = Schema.Struct({
    id: Schema.String.check(Schema.isUUID())
})

const MoodboardContent = async ({ params }: { params: Promise<{ id: string }> }) => Page(Effect.gen(function* () {
    yield* requireSession
    const { id } = yield* Effect.promise(() => params)
        .pipe(
            Effect.flatMap(Schema.decodeUnknownEffect(paramsSchema)),
            Effect.catchTag("SchemaError", () => new MoodboardNotFound({
                id: "Unknown ID"
            }))
        )
    const moodboardSvc = yield* MoodboardService
    const moodboard = yield* moodboardSvc.GetMoodboard(id)
    return (
        <div>
            <Link href="/app" className={"p-1"}>Back</Link>
            <h1>{moodboard.name}</h1>
        </div>
    )

}), {
    MoodboardNotFound: notFound
})

export default function MoodboardPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <MoodboardContent params={params} />
        </Suspense>
    )
}
