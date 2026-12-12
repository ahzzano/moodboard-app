# Pages 
When interacting with the backend, use Effects to process the data

Always use`Page()` when making a page that requires interacting with the backend. 

Example: 
```tsx
const ExampleContent = () => Page(Effect.gen(function* () {
    const session = yield* requireSession   // AUTH required. As such, this pattern must be used
    return (
        <div>
        <div> Hi! </div>
        </div>
    )

}), {})

export default function ExamplePage() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <ExampleContent/>
        </Suspense>
    )
}
```

You may disregard this pattern if the Page does not need to interact with the backend at all (i.e. A landing page)

# Designing Server Actions
When designing server actions, simply create an Effect and wrap it with a `ServerAction` instead

```typescript
// Example
"use server"
import { ServerAction } from "@/lib/server-action"

export const SomeAction = async(_prev: unknown, form: FormData) => ServerAction(
    Effect.gen(function* () {
        // insert business logic here
    })
)
```

## Rules
- NEVER use ServerAction in a `page.tsx` file. ServerAction is only to be used in an `actions.ts` file. 
- NEVER write an inline ServerAction. 

# Auth
- If a route should be protected. Always use `yield* requireSession` found in `auth.middleware.ts`
