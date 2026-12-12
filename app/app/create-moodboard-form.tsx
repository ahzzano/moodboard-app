"use client"

import { useActionState } from "react"
import { CreateMoodboardAction } from "./actions"

export function CreateMoodboardForm() {
    const [state, formAction, pending] = useActionState(CreateMoodboardAction, null)

    return (
        <form action={formAction}>
            <input name="name" type="text" placeholder="Moodboard name" required />
            <button type="submit" disabled={pending}>Create</button>
            {state && <p role="alert">{state.error}</p>}
        </form>
    )
}
