"use server"

import { ServerAction } from "@/lib/server-action"
import { UserService } from "@/server/services/user/user.service"
import { AuthRejected } from "@/server/services/auth/auth.errors"
import { Effect, Schema } from "effect"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

const SignInSchema = Schema.fromFormData(Schema.Struct({
    email: Schema.String,
    password: Schema.String
}))

const SignUpSchema = Schema.fromFormData(Schema.Struct({
    name: Schema.String,
    email: Schema.String,
    password: Schema.String

}))

export const SignInAction = async (_prev: unknown, form: FormData) => ServerAction(
    Schema.decodeEffect(SignInSchema)(form)
        .pipe(
            (data) => Effect.gen(function* () {
                const svc = yield* UserService
                const { email, password } = yield* data
                return yield* svc.signIn({
                    email: email,
                    password: password
                })
            }),
            Effect.flatMap(() => Effect.sync(() => redirect("/"))),
            Effect.catch(() => Effect.succeed({ error: "Invalid email or password" })),
        )
)

export const SignUpAction = async (_prev: unknown, form: FormData) => ServerAction(
    Schema.decodeEffect(SignUpSchema)(form)
        .pipe(
            (data) => Effect.gen(function* () {
                const svc = yield* UserService
                const { email, password, name } = yield* data
                return yield* svc.signUp({
                    name: name,
                    email: email,
                    password: password
                })
            }),
            Effect.flatMap(() => Effect.sync(() => redirect("/"))),
            // Sign-up errors are safe to show (e.g. password too short); sign-in stays generic.
            Effect.catch((e) => Effect.succeed({
                error: e instanceof AuthRejected ? e.cause : "Invalid form data"
            }))
        )
)

export const SignOutAction = async () => {
    const requestHeaders = await headers()
    return ServerAction(
        Effect.gen(function* () {
            const svc = yield* UserService
            return yield* svc.signOut(requestHeaders)
        })
    )
}
