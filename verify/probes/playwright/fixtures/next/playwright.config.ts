import { defineConfig } from '@playwright/test'
import { launchOptions } from '../../chrome'

export default defineConfig({ workers: 1, use: { baseURL: process.env.BASE_URL, ...launchOptions } })
