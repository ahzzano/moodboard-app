# Services Folder
This folder contains all the various services that the frontend may need

Each service is broken up as follows
```
example/
	- example.service.ts     // REQUIRED. The main business logic.
	- example.types.ts       // The various types that will be returned by the service 
	- example.errors.ts      // The various errors that could be raised by the service 
   	- example.queries.ts     // The various queries that is used by the service
    - example.middleware.ts  // Middlewares that are provided by the service. Applicable for Auth related services
```

## The Service File
The service file is simply the .service.ts file in the folder.
```typescript
// example.service.ts

// Service Class
export class ExampleService extends Context.Service<ExampleService, {
	readonly exampleMethod: Effect.Effect<void>
}>()("ExampleService") {}

// Service Layer
export const ExampleServiceLive = Layer.effect(
	ExampleService,
	Effect.gen(function* () {
		// Business Logic
		return {
			exampleMethod: Effect.succeed(void)
		}
	})
)
```

## Creating Services
Note that both the Service Class and the Service Layer are publicly available. 

In `runtime.ts`, the service layers are composed together so that the services can be used in runtime

```typescript
const InfrastructureLayer = Layer.mergeAll(
    //...
)

const ServiceLayer = Layer.mergeAll(
    //...
).pipe(
    Layer.provideMerge(InfrastructureLayer)
)
```

These two layers are separated by responsiblity 
- `InfrastructureLayer` - The layer that provides the services a resource they need to execute (i.e. a Database connection)
- `ServiceLayer` - The layer that exposes functions that allows the user to interact with the resources

## Errors
## Rules
### General
- When making Service methods

  If the method is a function, use `Effect.fn()` instead. Otherwise, use `Effect.gen()` instead
### Infrastructure Layer
- If there's a first party Effect library for that, prefer to use that over creating your own unless there's a justifiable reason to do so.
### Service Layer 
- Avoid instantiating resources in this layer. Instantiating layers should be done in the `InfrastructureLayer` instead. This allows the Service to use dependency injection to obtain the resources instead of managing it's own resource
