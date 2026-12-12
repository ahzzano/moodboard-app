import { Data } from "effect";

export class AuthError extends Data.TaggedError("AuthError")<{
    readonly cause: string
}> { }

export class AuthRejected extends AuthError { }

export class AuthCallFailed extends Data.TaggedError("AuthCallFailed")<{
    readonly cause: unknown
}> { }
