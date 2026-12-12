import { Data } from "effect";

export class NotFound extends Data.TaggedError("NotFound") { }
export class Forbidden extends Data.TaggedError("Forbidden") { }
export class Unauthenticated extends Data.TaggedError("Unauthenticated") { }
