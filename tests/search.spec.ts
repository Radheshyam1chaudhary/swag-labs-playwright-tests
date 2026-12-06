
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { SearchPage } from '../pages/SearchPage';
import { testUsers, testProducts } from '../test-data/users';

test.describe('TC-02: Product Catalog, Sorting & Details', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(testUsers.standard.username, testUsers.standard.password);
  });

  test('Positive: sort products by price low to high', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.sortBy('lohi');

    const priceTexts = await searchPage.itemPrices.allTextContents();
    const prices = priceTexts.map((p) => parseFloat(p.replace('$', '')));
    const sorted = [...prices].sort((a, b) => a - b);

    expect(prices).toEqual(sorted);
  });

  test('Positive: sort products by price high to low', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.sortBy('hilo');

    const priceTexts = await searchPage.itemPrices.allTextContents();
    const prices = priceTexts.map((p) => parseFloat(p.replace('$', '')));
    const sorted = [...prices].sort((a, b) => b - a);

    expect(prices).toEqual(sorted);
  });

  test('Positive: view product details page', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.itemNames.filter({ hasText: testProducts.backpack }).click();

    await expect(page).toHaveURL(/.*inventory-item\.html/);
    await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText(testProducts.backpack);
  });
});
