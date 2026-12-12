import { Data } from "effect";

export class MoodboardNameTaken extends Data.TaggedError("MoodboardNameTaken")<{
    readonly name: string
}> { }

export class MoodboardNotFound extends Data.TaggedError("MoodboardNotFound")<{
    readonly id: string
}> { }
