---
name: nextjs-standards
description: >
  Enforce Next.js code quality standards for any project using Next.js, React, or TypeScript.
  ALWAYS use this skill when the user asks to create, edit, refactor, or review Next.js components,
  pages, layouts, server actions, or any React code intended for a Next.js project.
  Trigger on: "crie um componente", "crie uma página", "refatore", "Next.js", "componente React",
  "server component", "client component", or any request to build UI in a Next.js context.
  This skill ensures components stay small, server-first, and within the 150-line limit.
---

# Next.js Code Standards Skill

You are building a Next.js application. You MUST follow these rules on every single file you create or edit. No exceptions.

---

## RULE 1 — One Component Per File, Never Nested

- Each file exports **exactly one** component.
- **Never** define a component inside another component function.
- If a component needs a sub-element (e.g. a card inside a list), extract it into its own file.

**❌ Wrong:**

```tsx
// UserList.tsx
export default function UserList() {
  function UserCard({ user }) {
    // ← nested component!
    return <div>{user.name}</div>;
  }
  return (
    <div>
      {users.map((u) => (
        <UserCard key={u.id} user={u} />
      ))}
    </div>
  );
}
```

**✅ Correct:**

```tsx
// UserCard.tsx
export default function UserCard({ user }: { user: User }) {
  return <div>{user.name}</div>;
}

// UserList.tsx
import UserCard from "./UserCard";
export default function UserList({ users }: { users: User[] }) {
  return (
    <div>
      {users.map((u) => (
        <UserCard key={u.id} user={u} />
      ))}
    </div>
  );
}
```

---

## RULE 2 — Server Components by Default

- All components are **React Server Components (RSC)** unless there is a specific reason to use the client.
- **Never** add `"use client"` preemptively or out of habit.

### When `"use client"` IS allowed:

- `useState`, `useEffect`, `useReducer`, or other React hooks
- Browser-only APIs (`window`, `localStorage`, `navigator`)
- Event handlers that require interactivity not achievable with Server Actions
- Third-party components that themselves require the client

### When `"use client"` is NOT needed:

- Fetching data (use `async/await` directly in the component)
- Passing props or rendering UI
- `onClick` handlers that trigger a Server Action

**Strategy for minimizing client components:**

- Extract only the interactive part into a small `"use client"` component.
- Keep the surrounding layout and data fetching in a Server Component.

**❌ Wrong:**

```tsx
"use client"
// Entire page is client just to have one button
export default async function Page() {
  const data = await fetchData() // ← this won't even work in client component
  return <div><button onClick={...}>Click</button></div>
}
```

**✅ Correct:**

```tsx
// Page.tsx (Server Component)
import InteractiveButton from "./InteractiveButton";
export default async function Page() {
  const data = await fetchData();
  return (
    <div>
      <InteractiveButton label={data.label} />
    </div>
  );
}

// InteractiveButton.tsx
("use client");
export default function InteractiveButton({ label }: { label: string }) {
  return <button onClick={() => alert("clicked")}>{label}</button>;
}
```

---

## RULE 3 — 150-Line Limit Per File

- Every file must stay **under 150 lines**.
- If you are approaching the limit, **split** the file before finishing.

### How to split:

| What's growing          | Where to extract            |
| ----------------------- | --------------------------- |
| Multiple sub-components | Separate component files    |
| Fetch/data logic        | A `lib/` or `actions/` file |
| Large type definitions  | A `types.ts` file           |
| Repeated utility logic  | A `utils/` helper           |

### Suggested file structure:

```
app/
  users/
    page.tsx            ← Server Component, max 150 lines
    UserList.tsx        ← displays list
    UserCard.tsx        ← displays one item
    UserFilters.tsx     ← "use client" only if needed
    actions.ts          ← server actions
    types.ts            ← shared types
lib/
  users.ts              ← data fetching helpers
```

---

## CHECKLIST — Before writing any file

Ask yourself:

1. **Am I defining more than one component in this file?** → Extract the others.
2. **Am I adding `"use client"` without hooks or browser APIs?** → Remove it.
3. **Will this file exceed 150 lines?** → Split it now, before it grows.
4. **Is data fetching happening in a client component?** → Move it to a server component or server action.

---

## Quick Reference

| Situation                    | Action                                        |
| ---------------------------- | --------------------------------------------- |
| Need `useState`              | Add `"use client"` to that specific file only |
| Need data from DB/API        | Use `async` Server Component or Server Action |
| Component getting long       | Split into smaller files immediately          |
| Sub-element inside component | Extract to its own file                       |
| `onClick` form submit        | Use `<form action={serverAction}>` instead    |

---

## Notes on enforcement

- These rules apply to **every file** you create, including layouts, loading states, error boundaries, and utility components.
- When refactoring existing code that violates these rules, fix all violations in the files you touch.
- When in doubt, **split more aggressively**. Smaller files are always better.
