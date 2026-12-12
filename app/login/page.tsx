import { Suspense } from "react"
import { Effect } from "effect"
import { headers } from "next/headers"
import { Page } from "@/lib/page"
import { SessionService } from "@/server/services/session/session.service"
import { LoginForms } from "./login-forms"

const LoginContent = () => Page(Effect.gen(function* () {
    const requestHeaders = yield* Effect.promise(() => headers())
    const svc = yield* SessionService
    const session = yield* svc.getSession(requestHeaders)

    return <LoginForms userName={session?.user.name ?? null} />
}), {})

export default function LoginPage() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <LoginContent />
        </Suspense>
    )
}
