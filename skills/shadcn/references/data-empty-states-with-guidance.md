---
title: Provide Actionable Empty States
impact: MEDIUM
impactDescription: tells users why the list is empty and what to do next
tags: data, empty-state, ux, guidance, onboarding
---

## Provide Actionable Empty States

An empty list has different causes: nothing exists yet, or the search and filters hide everything. Say which one it is and offer the action that solves it. Use shadcn's `Empty` components instead of your own markup.

**Incorrect (the user cannot see why the list is empty or what to do):**

```tsx
function TaskList({ tasks }: { tasks: Task[] }) {
  if (tasks.length === 0) return <p className="p-4 text-muted-foreground">No data.</p>

  return <TaskItems tasks={tasks} />
}
```

**Correct (one message and one action per cause):**

```tsx
import { ListTodoIcon, SearchXIcon } from "lucide-react"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

interface TaskListProps {
  tasks: Task[]
  isFiltered: boolean
  onClearFilters: () => void
  onCreateTask: () => void
}

function TaskList({ tasks, isFiltered, onClearFilters, onCreateTask }: TaskListProps) {
  if (tasks.length > 0) return <TaskItems tasks={tasks} />

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">{isFiltered ? <SearchXIcon /> : <ListTodoIcon />}</EmptyMedia>
        <EmptyTitle>{isFiltered ? "No matching tasks" : "No tasks yet"}</EmptyTitle>
        <EmptyDescription>
          {isFiltered ? "No task matches these filters." : "Create a task to start to track your work."}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {isFiltered ? (
          <Button variant="outline" onClick={onClearFilters}>Clear filters</Button>
        ) : (
          <Button onClick={onCreateTask}>Create task</Button>
        )}
      </EmptyContent>
    </Empty>
  )
}
```

A failed request is not an empty list. Show an error with a retry button for it.

Reference: [shadcn/ui Empty](https://ui.shadcn.com/docs/components/empty) · [Designing empty states](https://www.nngroup.com/articles/empty-state-interface-design/)
