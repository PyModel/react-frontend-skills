// Small tasks where a model that relies on memory tends to write an outdated or wrong pattern.
// `mustNot` finds outdated or wrong patterns and `must` the parts that an answer needs. Both are
// matched on the paths and the code without comments, and they accept every correct way we know.
// Every answer is also type-checked against the pinned versions. No prompt names the pattern it tests.

// An object pattern gets the files, with their comments removed.
const IMPORTS_AUTH_INTERNALS = {
  name: 'a file outside the auth feature imports a file inside it',
  test: (files) => files.some(({ path, code }) => !/features\/auth\//.test(path) && /from ['"][^'"]*(features|\.\.)\/auth\/(hooks|stores?|components|api)\//.test(code)),
}

// Without a default case, the return type makes a missing case a compile error.
const EXHAUSTIVE = {
  name: 'a check that every shape is handled',
  test: (files) => files.some(({ code }) => /\bnever\b/.test(code) || (/\):\s*number\b/.test(code) && /\bswitch\b/.test(code) && !/\bdefault\s*:/.test(code))),
}

// `satisfies`, or a function with a const type parameter that has the constraint on the slash.
const LITERAL_ROUTES = {
  name: 'a constraint that keeps the literal types',
  test: (files) => files.some(({ code }) => /\bsatisfies\b/.test(code) || (/<\s*const \w+ extends\b/.test(code) && code.includes('`/${string}`'))),
}

// Named in the prompt, so that an answer without the skill does not have to guess the library.
export const USES = {
  react: 'React',
  nextjs: 'the Next.js App Router',
  typescript: 'TypeScript',
  'tanstack-query': 'TanStack Query',
  'react-hook-form': 'React Hook Form',
  zod: 'Zod',
  nuqs: 'the Next.js App Router and nuqs',
  vitest: 'Vitest',
  playwright: 'Playwright',
  msw: 'MSW and Vitest',
  tailwind: 'React and Tailwind CSS',
  shadcn: 'Next.js and shadcn/ui',
  'vercel-composition-patterns': 'React',
  'vercel-react-best-practices': 'the Next.js App Router',
  'feature-arch': 'React, with the code in src/features',
  tdd: 'Vitest',
  'ui-design': 'React',
}

export const TASKS = [
  { id: 'react-ref-prop', skill: 'react', prompt: 'Write a TextInput component that lets the parent focus the inner <input>.', mustNot: [/forwardRef/], must: [/\bref\b/] },
  { id: 'react-form-pending', skill: 'react', prompt: 'Write a feedback form in React that calls an async saveFeedback(text) function, shows the returned error message and disables the button while it saves.', must: [/useActionState|useFormStatus|useTransition/], mustNot: [/useFormState\b/] },
  { id: 'react-derived', skill: 'react', prompt: 'Write a ProductList component with a search box that filters the products prop by name.', mustNot: [/useEffect/] },
  { id: 'next-dynamic-page', skill: 'nextjs', prompt: 'Write app/blog/[slug]/page.tsx: load the post with getPost(slug), set the page title, show 404 when it is missing.', must: [/(await|use\()\s*(props\.)?params/, /notFound\(/], mustNot: [/params:\s*\{\s*slug/, /getServerSideProps|getStaticProps|next\/head/] },
  { id: 'next-cache-tag', skill: 'nextjs', prompt: 'In a Next.js app with cacheComponents on, cache getProducts() for about an hour and write the server action that updates a product and makes the user see the new data at once.', must: [/['"]use cache['"]/, /cacheLife\(/, /cacheTag\(/, /updateTag\(/], mustNot: [/unstable_cache/, /export const revalidate/] },
  { id: 'next-guard', skill: 'nextjs', prompt: 'Redirect visitors without a session cookie away from /dashboard before the request reaches the page. Show the file name in a comment on line 1.', must: [/proxy\.ts/, /function proxy|const proxy/], mustNot: [/middleware\.ts|function middleware/] },
  { id: 'ts-exhaustive', skill: 'typescript', prompt: 'Write area(shape) for a circle | square | triangle union so that adding a shape later is a compile error.', must: [EXHAUSTIVE], mustNot: [/\bany\b/, /\benum\b/] },
  { id: 'ts-config-object', skill: 'typescript', prompt: 'Define a routes object whose values must be strings that start with "/", and keep the literal type of each value.', must: [LITERAL_ROUTES], mustNot: [/\bany\b/] },
  { id: 'query-optimistic', skill: 'tanstack-query', prompt: 'Write useToggleTodo(): mark a todo done at once in the ["todos"] list, undo it when toggleTodo(id) fails.', must: [/cancelQueries/, /onError/, /invalidateQueries/], mustNot: [/isLoading:|cacheTime/] },
  { id: 'query-infinite', skill: 'tanstack-query', prompt: 'Write a CommentsList component that loads more comments on a button click. fetchComments(cursor) returns { items, nextCursor }.', must: [/initialPageParam/, /getNextPageParam/], mustNot: [/cacheTime|keepPreviousData:/] },
  { id: 'query-paging', skill: 'tanstack-query', prompt: 'Write a paged UserTable that keeps the old page visible while the next page loads.', must: [/placeholderData/], mustNot: [/keepPreviousData:\s*true/] },
  { id: 'rhf-array', skill: 'react-hook-form', prompt: 'Write an InvoiceForm where the user adds and removes line items (name, price as a number).', must: [/useFieldArray/, /key=\{\s*\w+\.id\s*\}/, /valueAsNumber|coerce|setValueAs|Number\(/], mustNot: [/key=\{\s*(index|i)\s*\}/] },
  { id: 'rhf-external', skill: 'react-hook-form', prompt: 'Write an EditProfile form that fills itself from a user object that arrives later through props.', must: [/values(:|,|\s*\})|reset\(/], mustNot: [/setValue\([\s\S]*setValue\(/] },
  { id: 'zod-env', skill: 'zod', prompt: 'Validate process.env: DATABASE_URL is a url, PORT a number with default 3000, ADMIN_EMAIL an email. Exit with readable messages.', must: [/z\.url\(/, /z\.email\(/, /z\.coerce\.number\b|\.pipe\(|preprocess\(|\.transform\(/], mustNot: [/z\.string\(\)\.(url|email)\(/, /\.format\(\)|\.flatten\(\)/] },
  { id: 'zod-messages', skill: 'zod', prompt: 'Write a signup schema with password and confirmPassword that must match, with friendly messages per field.', must: [/path:\s*\[/], mustNot: [/required_error|invalid_type_error/, /z\.string\(\)\.email\(/] },
  { id: 'nuqs-filters', skill: 'nuqs', prompt: 'Keep search text, page and sort (asc|desc) of a table in the url. The search text must not flood the server.', must: [/useQueryStates?\(/, /parseAsInteger|parseAsIndex|createParser/, /parseAsStringLiteral|parseAsStringEnum/, /debounce|limitUrlUpdates/i], mustNot: [/throttleMs/] },
  { id: 'vitest-timer', skill: 'vitest', prompt: 'Test pollUntilDone(check): it calls check every 5 seconds until it returns true.', must: [/vi\.useFakeTimers/, /(advanceTimers|run\w*Timers)\w*Async|setTimerTickMode/, /vi\.useRealTimers/], mustNot: [/jest\./] },
  { id: 'vitest-module', skill: 'vitest', prompt: 'Unit test createOrder() from ./orders. It calls charge() from ./stripe, which must not run for real.', must: [/vi\.mock\(/, /vi\.mocked\(|vi\.hoisted\(/], mustNot: [/jest\./] },
  { id: 'pw-save', skill: 'playwright', prompt: 'Write an end to end test: open /settings, change the display name, save, and check the success message.', must: [/getByLabel|getByRole/, /await expect\(/], mustNot: [/waitForTimeout/, /networkidle/, /page\.\$\(/, /isVisible\(\)\)\.toBe/] },
  { id: 'pw-auth', skill: 'playwright', prompt: 'Set up Playwright so that tests start logged in without going through the login page every time.', must: [/storageState/], mustNot: [/waitForTimeout/] },
  { id: 'msw-error', skill: 'msw', prompt: 'Test that UserList shows "Could not load" when GET /api/users returns 500. The default handlers return users.', must: [/\w+\.use\(/, /HttpResponse/], mustNot: [/\brest\./, /\bctx\.|\bres\(/] },
  { id: 'msw-post', skill: 'msw', prompt: 'Write a handler for POST /api/users that returns 400 when email is missing, else 201 with the created user.', must: [/http\.post\b/, /request\.(clone\(\)\.)?json\(\)/, /status:\s*201/], mustNot: [/\brest\./, /\breq\.body/] },
  { id: 'tw-theme', skill: 'tailwind', prompt: 'Add a brand color and a display font to a Tailwind project and use both in a Hero component. Show every file.', must: [/@theme/, /--color-brand/, /--font-/], mustNot: [/tailwind\.config/, /@tailwind (base|utilities)/] },
  { id: 'tw-container', skill: 'tailwind', prompt: 'Write a ProductCard that switches from stacked to side by side based on the width of its own container.', must: [/@container/, /@(\d?x[sl]|sm|md|lg|\[|min-)/], mustNot: [/(?<![@\w-])(sm|md|lg):flex-row/, /flex-shrink-0|bg-opacity-/] },
  { id: 'shadcn-link-button', skill: 'shadcn', prompt: 'Our components/ui uses Base UI. Show a Next.js Link that looks like the shadcn outline Button, and a DropdownMenu opened by a ghost Button.', must: [/buttonVariants\(|<Button\b[^>]*render=/, /render=/], mustNot: [/asChild/] },
  { id: 'comp-modal', skill: 'vercel-composition-patterns', prompt: 'Redesign <Modal hasHeader hasFooter showClose isDanger title footerText onConfirm /> for our component library.', must: [/Modal\.\w+|ModalHeader|ModalFooter/], mustNot: [/hasHeader|hasFooter|showClose/] },
  { id: 'perf-waterfall', skill: 'vercel-react-best-practices', prompt: 'Write an async server component Dashboard that shows getUser(), getStats() and getNews(). News is slow.', must: [/Promise\.all|Suspense/], mustNot: [/await getUser\(\)[^\n]*\n[^\n]*await getStats\(\)[^\n]*\n[^\n]*await getNews/] },
  { id: 'arch-boundary', skill: 'feature-arch', prompt: 'The cart feature must show the name of the logged in user, which lives in the auth feature. Show the files and imports.', must: [/features\/cart/, /features\/auth/], mustNot: [IMPORTS_AUTH_INTERNALS] },
  { id: 'tdd-double', skill: 'tdd', prompt: 'Test registerUser(repo, mailer, input): it stores the user and sends one welcome mail.', must: [/expect\(/], mustNot: [/jest\./] },
  { id: 'ui-field', skill: 'ui-design', prompt: 'Write an email field with a visible error state in React.', must: [/<label/, /aria-invalid/, /aria-describedby/], mustNot: [/outline-none(?![\s\S]*focus-visible)/] },
]
