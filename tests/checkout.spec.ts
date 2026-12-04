import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { SearchPage } from '../pages/SearchPage';
import { testUsers, testProducts, checkoutData } from '../test-data/users';

test.describe('TC-03: Shopping Cart & Checkout Workflows', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(testUsers.standard.username, testUsers.standard.password);
  });

  test('Positive: add item to cart and complete checkout', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.addProductToCart(testProducts.backpack);
    await expect(searchPage.cartBadge).toHaveText('1');

    await searchPage.openCart();
    await expect(page).toHaveURL(/.*cart\.html/);
    await expect(searchPage.itemNames).toHaveText(testProducts.backpack);

    await searchPage.checkoutButton.click();
    await expect(page).toHaveURL(/.*checkout-step-one\.html/);

    await searchPage.fillCheckoutInfo(
      checkoutData.valid.firstName,
      checkoutData.valid.lastName,
      checkoutData.valid.postalCode
    );
    await expect(page).toHaveURL(/.*checkout-step-two\.html/);

    await searchPage.finishButton.click();
    await expect(page).toHaveURL(/.*checkout-complete\.html/);
    await expect(searchPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('Negative: empty postal code prevents checkout continuation', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.addProductToCart(testProducts.bikeLight);
    await searchPage.openCart();
    await searchPage.checkoutButton.click();

    await searchPage.fillCheckoutInfo(
      checkoutData.valid.firstName,
      checkoutData.valid.lastName,
      ''
    );

    await expect(searchPage.checkoutError).toBeVisible();
    await expect(searchPage.checkoutError).toContainText('Postal Code is required');
  });
});