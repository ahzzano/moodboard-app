"use client"

import { useActionState } from "react"
import { UpdateProfileAction } from "./actions"

export function ProfileForm({ name, image }: { name: string, image: string | null }) {
    const [state, formAction, pending] = useActionState(UpdateProfileAction, null)

    return (
        <form action={formAction}>
            <input name="name" type="text" placeholder="Name" defaultValue={name} required />
            <input name="image" type="url" placeholder="Avatar URL" defaultValue={image ?? ""} />
            <button type="submit" disabled={pending}>Save</button>
            {state && "error" in state && <p role="alert">{state.error}</p>}
            {state && "success" in state && <p role="status">Profile updated</p>}
        </form>
    )
}
