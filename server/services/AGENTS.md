# Services Folder
This folder contains all the various services that the frontend may need

Each service is broken up as follows
```
example/
	- example.service.ts // REQUIRED. The main business logic.
	- example.types.ts   // The various types that will be returned by the service 
	- example.errors.ts  // The various errors that could be raised by the service 
```

## The Service File
The service file is simply the .service.ts file in the folder.
```typescript
// example.service.ts

export class ExampleService extends Context.Service<ExampleService, {
	readonly exampleMethod: Effect.Effect<void>
}>()("ExampleService") {}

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
