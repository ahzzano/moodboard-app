import { Data } from "effect";

export class MoodboardNameTaken extends Data.TaggedError("MoodboardNameTaken")<{
    readonly name: string
}> { }
