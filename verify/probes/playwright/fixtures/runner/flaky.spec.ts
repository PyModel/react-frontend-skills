import { expect, test } from '@playwright/test'

test('passes on retry', ({}, testInfo) => expect(testInfo.retry).toBe(1))
