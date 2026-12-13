import { Data } from "effect";

export class StorageKeyInvalid extends Data.TaggedError("StorageKeyInvalid")<{
    readonly key: string
}> { }
