import { test, expect } from '@playwright/test';
import { bypassAuth, cleanupRoutes } from './helpers/auth';

test.describe('Health Check', () => {
  test.beforeEach(async ({ page }) => {
    await bypassAuth(page);
  });

  test.afterEach(async ({ page }) => {
    await cleanupRoutes(page);
  });

  test('app loads and shows the header', async ({ page }) => {
    await page.goto('/');
    // Wait for the header to appear — proves React rendered
    await expect(page.locator('header')).toBeVisible();
    // Title is present
    await expect(page.locator('text=Veritas Kanban')).toBeVisible();
  });

  test('kanban board renders with all four columns', async ({ page }) => {
    await page.goto('/');

    // Wait for columns to load — data fetches via API, so allow time for loading
    const todoColumn = page.getByRole('heading', { name: /待办|To Do/i });
    const inProgressColumn = page.getByRole('heading', { name: /进行中|In Progress/i });
    const blockedColumn = page.getByRole('heading', { name: /已阻塞|Blocked/i });
    const doneColumn = page.getByRole('heading', { name: /已完成|Done/i });

    await expect(todoColumn).toBeVisible({ timeout: 15_000 });
    await expect(inProgressColumn).toBeVisible();
    await expect(blockedColumn).toBeVisible();
    await expect(doneColumn).toBeVisible();
  });

  test('header shows create button and settings button', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();

    // The "New Task" / "+" button should be in the header
    const createBtn = page.locator('header button', { hasText: /新建任务|New Task|Create/ });
    await expect(createBtn).toBeVisible();

    // Settings button (gear icon)
    const settingsBtn = page.locator('header button:has(svg.lucide-settings)');
    await expect(settingsBtn).toBeVisible();
  });
});
