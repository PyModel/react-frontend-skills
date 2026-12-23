# Eval results, 2026-12-22

"Old" is the skills at v4.3.0 (`d21b8fc`), "new" is the skills at `fef61a7`. Total cost: 20.94 USD (Sonnet 5.6 18.30, Haiku 5.5 2.64).

## Generated code

30 tasks. An answer is clean when it has no outdated pattern, misses no required part and type-checks against the pinned versions.

| Model | Skill | Runs | Clean answers | Mean ± standard deviation | Answers with an outdated pattern |
|---|---|---|---|---|---|
| Haiku 5.5 | none | 10 | 266 of 300 | 88.7% ± 3.2 | 14 |
| Haiku 5.5 | old | 10 | 289 of 300 | 96.3% ± 4.0 | 0 |
| Haiku 5.5 | new | 10 | 294 of 300 | 98.0% ± 3.2 | 0 |
| Sonnet 5.6 | none | 3 | 90 of 90 | 100% | 0 |
| Sonnet 5.6 | old | 3 | 89 of 90 | 98.9% ± 1.9 | 0 |
| Sonnet 5.6 | new | 3 | 90 of 90 | 100% | 0 |

- A skill helps Haiku: 14 outdated answers without one, 0 with the old or the new skill (Fisher exact test, p = 0.0001).
- New against old on Haiku is not significant. All flagged answers of these two arms were read without knowing the arm; 1 old and 2 new flags were grader mistakes, which leaves 10 and 4 failures (p = 0.17).
- Sonnet 5.6 solves these tasks without a skill, so they cannot show a difference between skills for it. The one old failure is a grader mistake too: the answer type-checks when its `./api` exists.
- The old and new Sonnet runs used prompts that did not name the library. The other runs name it.

## Skill selection

Sonnet 5.6, 216 requests, 3 runs. The old and new descriptions are the same text, so the two runs are 6 repeats of one baseline.

| Descriptions | Tuning requests (158) | Held-out requests (58) |
|---|---|---|
| Current, first 3 runs | 97.3% ± 0.7 | 90.8% ± 1.0 |
| Current, next 3 runs | 96.6% ± 0.4 | 90.2% ± 1.0 |
| Longer draft, 280 tokens | 95.6% ± 0.6 | not run |

- The goal of 95% on the held-out requests is not met.
- The longer draft was worse, because more words made the model load extra skills. It also broke the limit of 120 words. The descriptions stay as they are.
- Do not tune on the held-out requests. Write new ones when they have been read.

## How the grader changed

The first grader marked correct answers wrong: it checked each fence alone, matched comments, and rejected valid forms. It gave Sonnet 65.6% (none), 76.7% (old) and 70.0% (new). All saved answers of the table above were graded again with the final version (`run.mjs grade`).
