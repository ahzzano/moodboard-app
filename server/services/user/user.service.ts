import { Context, Effect, Layer } from "effect";
import { isAPIError } from "better-auth/api";
import { AuthRejected } from "../auth/auth.errors";
import { SignInOptions, SignUpOptions, SignInResult, SignUpResult, UpdateProfileOptions } from "../auth/auth.types";
import { BetterAuth } from "../auth/auth.service";

// better-auth rejections (bad password, duplicate email, ...) are APIErrors; anything else is a real bug.
const callAuth = <A>(run: () => Promise<A>) =>
    Effect.tryPromise({ try: run, catch: (e) => e }).pipe(
        Effect.catch((e) => isAPIError(e)
            ? Effect.fail(new AuthRejected({ cause: e.body?.message ?? e.message }))
            : Effect.die(e))
    )

export class UserService extends Context.Service<UserService, {
    readonly signIn: (signInOptions: SignInOptions) => Effect.Effect<SignInResult, AuthRejected>,
    readonly signUp: (signUpOptions: SignUpOptions) => Effect.Effect<SignUpResult, AuthRejected>,
    readonly signOut: (headers: Headers) => Effect.Effect<boolean>,
    readonly updateProfile: (headers: Headers, opts: UpdateProfileOptions) => Effect.Effect<void, AuthRejected>
}>()("UserService") { }

export const UserServiceLive = Layer.effect(
    UserService,
    Effect.gen(function* () {
        const { auth } = yield* BetterAuth

        return {
            signIn: (signInOptions: SignInOptions) => Effect.gen(function* () {
                return yield* callAuth(() => auth.api.signInEmail({
                    body: signInOptions,
                }))
            }),
            signUp: (signUpOptions: SignUpOptions) => Effect.gen(function* () {
                return yield* callAuth(() => auth.api.signUpEmail({
                    body: signUpOptions,
                }))
            }),
            signOut: (headers: Headers) => Effect.gen(function* () {
                const result = yield* Effect.promise(() => auth.api.signOut({ headers }))
                return result.success
            }),
            updateProfile: (headers: Headers, { name, image }: UpdateProfileOptions) => callAuth(() => auth.api.updateUser({
                headers,
                body: { name, image },
            })).pipe(Effect.asVoid)

        }
    })
)
