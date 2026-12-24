import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';

// Doesn't override variables that are already set, so CI can provide its own
config({ path: '.env.test', quiet: true });

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    setupFiles: ['./tests/setup.ts'],
    // All test files share one database, so they can't run at the same time
    fileParallelism: false,
  },
});
