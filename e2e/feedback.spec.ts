import { test, expect } from '@playwright/test';
import { bypassAuth, cleanupRoutes } from './helpers/auth';

test.describe('Feedback panel', () => {
  test.beforeEach(async ({ page }) => {
    await bypassAuth(page);
  });

  test.afterEach(async ({ page }) => {
    await cleanupRoutes(page);
  });

  test('renders feedback browse state and filters', async ({ page }) => {
    await page.goto('/', { timeout: 15_000 });

    await expect(page.getByRole('heading', { name: /用户反馈|User Feedback/i })).toBeVisible({
      timeout: 15_000,
    });
    await page.getByRole('tab', { name: /浏览|Browse/i }).click();

    await expect(page.getByPlaceholder(/按 agent 筛选|Filter by agent/i)).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page
        .locator('button[role="combobox"]')
        .filter({ hasText: /情绪|全部情绪|Sentiment|All sentiments/i })
        .first()
    ).toBeVisible();
    await expect(
      page
        .locator('button[role="combobox"]')
        .filter({ hasText: /分类|全部分类|Category|All categories/i })
        .first()
    ).toBeVisible();
    await expect(
      page
        .locator('button[role="combobox"]')
        .filter({ hasText: /状态|全部状态|未解决|已解决|Status|All statuses|Unresolved|Resolved/i })
        .first()
    ).toBeVisible();

    await expect(
      page
        .locator(
          'text=/暂无反馈|No feedback found\\.|加载中|Loading|已解决|未解决|Resolved|Unresolved/i'
        )
        .first()
    ).toBeVisible({ timeout: 15_000 });
  });
});
