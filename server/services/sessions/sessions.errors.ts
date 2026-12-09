import { Data } from "effect";

export class DatabaseError extends Data.TaggedError("DatabaseError")<{
    readonly reason: string
}> {

}


export class SessionError extends Data.TaggedError("SessionError")<{
    readonly cause: string
}> {

}
