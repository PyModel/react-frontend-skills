// What a TypeScript diagnostic means for a documentation snippet.
//
// This list was fixed before the first full run. A code moves here only when it can never point at
// a wrong library API; it is not a place to silence a failing snippet. Fix the snippet instead.

// The block shows alternatives side by side, or several files in one fence.
const REPEATED_DECLARATION = new Set([2300, 2323, 2393, 2395, 2440, 2451, 2528, 2652])

// The block is the body of a function the reader already has.
const FUNCTION_BODY_EXCERPT = new Set([1108])

// A callback parameter has no type only because the function it is passed to lives outside the
// snippet. The same codes on a declaration the snippet owns are real errors.
export const IMPLICIT_ANY = new Set([7006, 7019, 7031])

// Reported by the parser or the grammar check, before any type is known. JSX errors keep numbers
// outside the 1000 range. 1108 is noise (above); 1308, 1375 and 1378 are semantic `await` errors.
const JSX_SYNTAX = new Set([2657, 17002, 17008, 17014, 17015])
const SEMANTIC_1000S = new Set([1108, 1308, 1375, 1378])
export const isSyntaxError = (code) => JSX_SYNTAX.has(code) || (code >= 1000 && code < 2000 && !SEMANTIC_1000S.has(code))

export const isExcerptNoise = (code) => REPEATED_DECLARATION.has(code) || FUNCTION_BODY_EXCERPT.has(code)

// "Cannot find name": resolved by importing it from an audited package or declaring it as the
// reader's own code, never ignored.
export const UNRESOLVED_NAME = new Set([2304, 2503, 2552, 2580, 2582, 2591, 2593, 2686, 18004])

// Modules that belong to the reader's project.
export const isProjectModule = (specifier) => /^(\.{1,2}(\/|$)|@\/|~\/|#)/.test(specifier)
