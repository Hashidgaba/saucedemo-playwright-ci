const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://www.saucedemo.com/';
const STANDARD_USER = 'standard_user';
const LOCKED_USER = 'locked_out_user';
const PASSWORD = 'secret_sauce';

async function loginAsStandardUser(page) {
  await page.goto(BASE_URL);
  await page.locator('[data-test="username"]').fill(STANDARD_USER);
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/.*inventory\.html/);
}

test('TC01: Sign in with a valid demo account', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.locator('[data-test="username"]').fill(STANDARD_USER);
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();

  await expect(page).toHaveURL(/wrong-url-for-ci-failure-test/);
  await expect(page.locator('.inventory_list')).toBeVisible();
});

test('TC02: Enter an invalid password', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.locator('[data-test="username"]').fill(STANDARD_USER);
  await page.locator('[data-test="password"]').fill('wrong_password');
  await page.locator('[data-test="login-button"]').click();

  await expect(page.locator('[data-test="error"]')).toBeVisible();
  await expect(page).toHaveURL(BASE_URL);
});

test('TC03: Add a named product and open the cart', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('.shopping_cart_link').click();

  await expect(page.locator('.inventory_item_name')).toHaveText('Sauce Labs Backpack');
  await expect(page.locator('.cart_quantity')).toHaveText('1');
});

test('TC04: Add a product, then remove it', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await page.locator('.shopping_cart_link').click();
  await expect(page.locator('.inventory_item_name')).toHaveText('Sauce Labs Bike Light');

  await page.locator('[data-test="remove-sauce-labs-bike-light"]').click();

  await expect(page.locator('.inventory_item_name')).toHaveCount(0);
  await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
});

test('TC05: Start checkout with an item and omit a required field', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-test="checkout"]').click();

  await page.locator('[data-test="lastName"]').fill('Rasheed');
  await page.locator('[data-test="postalCode"]').fill('75300');
  await page.locator('[data-test="continue"]').click();

  await expect(page.locator('[data-test="error"]')).toContainText('First Name is required');
  await expect(page).toHaveURL(/.*checkout-step-one\.html/);
});

test('TC06: Complete checkout using valid sample details', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-test="checkout"]').click();

  await page.locator('[data-test="firstName"]').fill('Hashid');
  await page.locator('[data-test="lastName"]').fill('Rasheed');
  await page.locator('[data-test="postalCode"]').fill('75300');
  await page.locator('[data-test="continue"]').click();
  await page.locator('[data-test="finish"]').click();

  await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
});

test('TC07: Attempt login with the locked-out demo account', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.locator('[data-test="username"]').fill(LOCKED_USER);
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();

  await expect(page.locator('[data-test="error"]')).toContainText('Sorry, this user has been locked out');
  await expect(page.locator('[data-test="login-button"]')).toBeVisible();
});

test('TC08: Sign in and log out through the menu', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('#react-burger-menu-btn').click();
  await page.locator('#logout_sidebar_link').click();

  await expect(page.locator('[data-test="login-button"]')).toBeVisible();
  await expect(page).toHaveURL(BASE_URL);
});

test('TC09: Open a named product from the inventory', async ({ page }) => {
  await loginAsStandardUser(page);

  const itemCard = page.locator('.inventory_item').filter({ hasText: 'Sauce Labs Bolt T-Shirt' });
  const expectedPrice = await itemCard.locator('.inventory_item_price').innerText();

  await itemCard.locator('.inventory_item_name').click();

  await expect(page.locator('.inventory_details_name')).toHaveText('Sauce Labs Bolt T-Shirt');
  await expect(page.locator('.inventory_details_price')).toHaveText(expectedPrice);
});

test('TC10: Sort the inventory by price, low to high', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="product-sort-container"]').selectOption('lohi');

  const priceTexts = await page.locator('.inventory_item_price').allInnerTexts();
  const prices = priceTexts.map((p) => parseFloat(p.replace('$', '')));
  const sortedPrices = [...prices].sort((a, b) => a - b);

  expect(prices).toEqual(sortedPrices);
});

test('TC11: Sort the inventory by name, Z to A', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="product-sort-container"]').selectOption('za');

  const names = await page.locator('.inventory_item_name').allInnerTexts();
  const sortedNames = [...names].sort((a, b) => b.localeCompare(a));

  expect(names).toEqual(sortedNames);
});

test('TC12: Add two distinct products and open the cart', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-fleece-jacket"]').click();
  await page.locator('.shopping_cart_link').click();

  await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
  const cartItems = await page.locator('.inventory_item_name').allInnerTexts();
  expect(cartItems).toEqual(['Sauce Labs Backpack', 'Sauce Labs Fleece Jacket']);
});

test('TC13: Add a product, open the cart, then select Continue Shopping', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-test="continue-shopping"]').click();

  await expect(page).toHaveURL(/.*inventory\.html/);
  await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
  await expect(page.locator('[data-test="remove-sauce-labs-onesie"]')).toBeVisible();
});

test('TC14: Reach the checkout overview with two different products', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-test="checkout"]').click();

  await page.locator('[data-test="firstName"]').fill('Hashid');
  await page.locator('[data-test="lastName"]').fill('Rasheed');
  await page.locator('[data-test="postalCode"]').fill('75300');
  await page.locator('[data-test="continue"]').click();

  const itemPricesText = await page.locator('.inventory_item_price').allInnerTexts();
  const expectedSubtotal = itemPricesText
    .map((p) => parseFloat(p.replace('$', '')))
    .reduce((sum, val) => sum + val, 0);

  const subtotalText = await page.locator('.summary_subtotal_label').innerText();
  const taxText = await page.locator('.summary_tax_label').innerText();
  const totalText = await page.locator('.summary_total_label').innerText();

  const displayedSubtotal = parseFloat(subtotalText.replace('Item total: $', ''));
  const displayedTax = parseFloat(taxText.replace('Tax: $', ''));
  const displayedTotal = parseFloat(totalText.replace('Total: $', ''));

  expect(displayedSubtotal).toBeCloseTo(expectedSubtotal, 2);
  expect(displayedTotal).toBeCloseTo(displayedSubtotal + displayedTax, 2);
});

test('TC15: Start checkout and cancel on the customer information page', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-test="checkout"]').click();
  await page.locator('[data-test="cancel"]').click();

  await expect(page).toHaveURL(/.*cart\.html/);
  await expect(page.locator('.inventory_item_name')).toHaveText('Sauce Labs Backpack');
});