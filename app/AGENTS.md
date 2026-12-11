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
