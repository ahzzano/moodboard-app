import { Layer, ManagedRuntime } from "effect"
import { DatabaseLayer } from "./services/database/database.service"
import { BetterAuthLive } from "./services/auth/auth.service"
import { UserServiceLive } from "./services/user/user.service"
import { SessionServiceLive } from "./services/session/session.service"
import { HandlerServiceLive } from "./services/handler/handler.service"
import { MoodboardServiceLive } from "./services/moodboard/moodboard.service"

const AuthLayer = Layer.mergeAll(
    UserServiceLive,
    SessionServiceLive,
    HandlerServiceLive
).pipe(
    Layer.provide(BetterAuthLive)
)

const InfrastructureLayer = Layer.mergeAll(
    DatabaseLayer,
    AuthLayer
)

const ServiceLayer = Layer.mergeAll(
    MoodboardServiceLive
).pipe(
    Layer.provideMerge(InfrastructureLayer)
)

export const runtime = ManagedRuntime.make(ServiceLayer)
