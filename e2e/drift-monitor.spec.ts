import { test, expect } from '@playwright/test';
import { bypassAuth, cleanupRoutes } from './helpers/auth';

test.describe('Drift monitor', () => {
  test.beforeEach(async ({ page }) => {
    await bypassAuth(page);
  });

  test.afterEach(async ({ page }) => {
    await cleanupRoutes(page);
  });

  test('renders alerts and baselines sections', async ({ page }) => {
    await page.goto('/drift', { timeout: 15_000 });

    await expect(
      page.getByRole('heading', { name: /行为漂移监控|Behavioral Drift Monitor/i })
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByPlaceholder('Agent ID')).toBeVisible();
    await expect(page.getByRole('button', { name: /分析 agent|Analyze Agent/i })).toBeVisible();

    await expect(page.getByRole('heading', { name: /告警|Alerts/i })).toBeVisible();
    await expect(
      page
        .locator(
          'text=/当前筛选条件下没有漂移告警|No drift alerts for the current filter\\.|严重级别|Severity|确认|Acknowledge/i'
        )
        .first()
    ).toBeVisible({ timeout: 15_000 });

    await expect(page.getByRole('heading', { name: /基线|Baselines/i })).toBeVisible();
    await expect(
      page
        .locator(
          'text=/尚未计算任何漂移基线|No drift baselines have been computed yet\\.|重置该 agent 的基线|Reset Agent Baselines|样本数|Samples/i'
        )
        .first()
    ).toBeVisible({ timeout: 15_000 });
  });
});
