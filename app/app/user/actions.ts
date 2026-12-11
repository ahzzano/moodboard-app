"use server"

import { ServerAction } from "@/lib/server-action"
import { UserService } from "@/server/services/user/user.service"
import { AuthRejected } from "@/server/services/auth/auth.errors"
import { Effect, Schema } from "effect"
import { headers } from "next/headers"

const UpdateProfileSchema = Schema.fromFormData(Schema.Struct({
    name: Schema.String,
    image: Schema.String
}))

type UpdateProfileState = { error: string } | { success: true }

export const UpdateProfileAction = async (_prev: unknown, form: FormData): Promise<UpdateProfileState> => {
    const requestHeaders = await headers()

    return ServerAction(
        Schema.decodeEffect(UpdateProfileSchema)(form)
            .pipe(
                (data) => Effect.gen(function* () {
                    const { name, image } = yield* data

                    const trimmedName = name.trim()
                    if (!trimmedName) return { error: "Name is required" } as UpdateProfileState

                    const trimmedImage = image.trim()
                    let parsedImage: string | null = null
                    if (trimmedImage) {
                        const url = yield* Effect.try({
                            try: () => new URL(trimmedImage),
                            catch: () => new AuthRejected({ cause: "Invalid avatar URL" })
                        })
                        if (url.protocol !== "http:" && url.protocol !== "https:") {
                            return { error: "Invalid avatar URL" } as UpdateProfileState
                        }
                        parsedImage = trimmedImage
                    }

                    const svc = yield* UserService
                    yield* svc.updateProfile(requestHeaders, { name: trimmedName, image: parsedImage })

                    return { success: true } as UpdateProfileState
                }),
                Effect.catch((e) => Effect.succeed({
                    error: e instanceof AuthRejected ? e.cause : "Invalid form data"
                } as UpdateProfileState))
            )
    )
}
