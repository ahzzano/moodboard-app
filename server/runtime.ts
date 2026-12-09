import { Layer, ManagedRuntime } from "effect"
import { DatabaseLayer } from "./services/database/database.service"
import { SessionServiceLive } from "./services/sessions/sessions.service"
import { AuthServiceLive } from "./services/auth/auth.service"

const InfrastructureLayer = Layer.mergeAll(
    DatabaseLayer,
    AuthServiceLive
)

const ServiceLayer = Layer.mergeAll(
    SessionServiceLive
).pipe(
    Layer.provideMerge(InfrastructureLayer)
)

export const runtime = ManagedRuntime.make(ServiceLayer)
