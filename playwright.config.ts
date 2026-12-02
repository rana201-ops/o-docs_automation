
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({

    // Test folder
    testDir: './tests',
   testMatch: '**/*.spec.ts',

    // Execution settings
    fullyParallel: false,
    workers: 1,
    forbidOnly: !!process.env.CI,
    retries: 0,

    // Timeout
    timeout: 1700000,

    expect: {
        timeout: 10000,
    },

    // HTML report
    reporter: 'html',

    // Browser settings
    use: {
        browserName: 'chromium',
        headless: false,

        // Maximize browser window
        viewport: null,
        launchOptions: {
            args: ['--start-maximized'],
        },

        // Test evidence
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',
    },

    // Results folder
    outputDir: './test-results',
});
