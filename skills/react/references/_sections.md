# Sections

This file defines all sections, their ordering, impact levels, and descriptions.
The section ID (in parentheses) is the filename prefix used to group rules.

---

## 1. Server Components (rsc)

**Impact:** CRITICAL
**Description:** Correct server/client boundaries and server data access keep component code and data fetching out of the browser and avoid client-side waterfalls.

## 2. Concurrent Rendering (conc)

**Impact:** HIGH
**Description:** useTransition and useDeferredValue render slow updates in the background, so the UI keeps responding to input.

## 3. Actions & Forms (form)

**Impact:** HIGH
**Description:** useActionState, useOptimistic, and form actions provide declarative mutation handling with automatic pending states.

## 4. Data Fetching (data)

**Impact:** HIGH
**Description:** The use() API, Suspense for data, and cache() for deduplication enable efficient async data patterns.

## 5. State Management (rstate)

**Impact:** MEDIUM-HIGH
**Description:** Proper useState patterns, useReducer for complex state, and context optimization prevent unnecessary re-renders.

## 6. Memoization & Performance (memo)

**Impact:** MEDIUM
**Description:** Strategic useMemo, useCallback, and React Compiler integration reduce computation and stabilize references.

## 7. Effects & Events (effect)

**Impact:** MEDIUM
**Description:** Proper useEffect patterns, useEffectEvent for non-reactive logic, and avoiding unnecessary effects improve reliability.

## 8. Component Patterns (rcomp)

**Impact:** LOW-MEDIUM
**Description:** Composition over inheritance, render props, and children patterns enable flexible, reusable components.
