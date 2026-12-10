"use client"

import { useActionState } from "react"
import { authClient } from "@/lib/auth-client"
import { SignInAction, SignOutAction, SignUpAction } from "./actions"

export default function LoginPage() {
    const [signInState, signInForm, signInPending] = useActionState(SignInAction, null)
    const [signUpState, signUpForm, signUpPending] = useActionState(SignUpAction, null)

    const { data: session, refetch } = authClient.useSession()

    return (
        <div>
            <p>
                Signed in as: <span>{session ? session.user.name : "nobody"}</span>
                <button type="button" onClick={async () => { await SignOutAction(); refetch() }}>
                    Log out
                </button>
            </p>

            <form action={signInForm}>
                <h2>Log in</h2>
                <input name="email" type="email" placeholder="Email" required />
                <input name="password" type="password" placeholder="Password" required />
                <button type="submit" disabled={signInPending}>Log in</button>
                {signInState?.error && <p role="alert">{signInState.error}</p>}
            </form>

            <form action={signUpForm}>
                <h2>Register</h2>
                <input name="name" type="text" placeholder="Name" required />
                <input name="email" type="email" placeholder="Email" required />
                <input name="password" type="password" placeholder="Password" required />
                <button type="submit" disabled={signUpPending}>Register</button>
                {signUpState?.error && <p role="alert">{signUpState.error}</p>}
            </form>
        </div>
    )
}
