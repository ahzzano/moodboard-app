"use server"

import { ServerAction } from "@/lib/server-action"
import { UserService } from "@/server/services/user/user.service"
import { AuthRejected } from "@/server/services/auth/auth.errors"
import { Effect, Schema } from "effect"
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
    Effect.gen(function* () {
        const { email, password } = yield* Schema.decodeEffect(SignInSchema)(form)
        yield* (yield* UserService).signIn({ email, password })
        return yield* Effect.promise<never>(() => redirect("/app"))
    }).pipe(
        Effect.catch(() => Effect.succeed({ error: "Invalid email or password" }))
    )
)

export const SignUpAction = async (_prev: unknown, form: FormData) => ServerAction(
    Effect.gen(function* () {
        const { name, email, password } = yield* Schema.decodeEffect(SignUpSchema)(form)
        yield* (yield* UserService).signUp({ name, email, password })
        return yield* Effect.promise<never>(() => redirect("/app"))
    }).pipe(
        // Sign-up errors are safe to show (e.g. password too short); sign-in stays generic.
        Effect.catch((e) => Effect.succeed({
            error: e instanceof AuthRejected ? e.cause : "Invalid form data"
        }))
    )
)
