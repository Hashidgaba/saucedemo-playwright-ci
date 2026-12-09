const { test, expect } = require('@playwright/test');

async function loginAsStandardUser(page) {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);
}

// 1. Authentication & Session Access (3 tests)
test('TC01: Sign in with a valid demo account', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('.title')).toHaveText('Products');
});

test('TC02: Reject invalid password with visible error message', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('wrong_password');
  await page.locator('[data-test="login-button"]').click();

  const errorBanner = page.locator('[data-test="error"]');
  await expect(errorBanner).toBeVisible();
  await expect(errorBanner).toContainText('Username and password do not match');
});

test('TC03: Reject locked_out_user account with locked out error', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('locked_out_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();

  const errorBanner = page.locator('[data-test="error"]');
  await expect(errorBanner).toBeVisible();
  await expect(errorBanner).toContainText('Sorry, this user has been locked out');
});

// 2. Inventory & Product Discovery (4 tests)
test('TC04: Display all 6 products with title, description, price, and image', async ({ page }) => {
  await loginAsStandardUser(page);

  const items = page.locator('.inventory_item');
  await expect(items).toHaveCount(6);

  const count = await items.count();
  for (let i = 0; i < count; i++) {
    const item = items.nth(i);
    await expect(item.locator('.inventory_item_name')).not.toBeEmpty();
    await expect(item.locator('.inventory_item_desc')).not.toBeEmpty();
    await expect(item.locator('.inventory_item_price')).toContainText('$');
    await expect(item.locator('img.inventory_item_img')).toBeVisible();
  }
});

test('TC05: Sort products by Price (low to high)', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="product-sort-container"]').selectOption('lohi');
  const priceTexts = await page.locator('.inventory_item_price').allInnerTexts();
  const prices = priceTexts.map((p) => parseFloat(p.replace('$', '')));

  const sortedPrices = [...prices].sort((a, b) => a - b);
  expect(prices).toEqual(sortedPrices);
});

test('TC06: Sort products by Name (Z to A)', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="product-sort-container"]').selectOption('za');
  const names = await page.locator('.inventory_item_name').allInnerTexts();

  const sortedNames = [...names].sort((a, b) => b.localeCompare(a));
  expect(names).toEqual(sortedNames);
});

test('TC07: Open product detail page and navigate back to inventory', async ({ page }) => {
  await loginAsStandardUser(page);

  const firstProductName = await page.locator('.inventory_item_name').first().innerText();
  await page.locator('.inventory_item_name').first().click();

  await expect(page).toHaveURL(/inventory-item\.html/);
  await expect(page.locator('.inventory_details_name')).toHaveText(firstProductName);

  await page.locator('[data-test="back-to-products"]').click();
  await expect(page).toHaveURL(/inventory\.html/);
});

// 3. Cart Management (3 tests)
test('TC08: Add multiple items to cart and verify cart badge count', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();

  await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
});

test('TC09: Remove item from cart page and update badge count', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await page.locator('.shopping_cart_link').click();

  await expect(page).toHaveURL(/cart\.html/);
  await expect(page.locator('.cart_item')).toHaveCount(2);

  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();
  await expect(page.locator('.cart_item')).toHaveCount(1);
  await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
});

test('TC10: Persist cart contents across page reload and navigation', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-bolt-t-shirt"]').click();
  await page.reload();
  await expect(page.locator('.shopping_cart_badge')).toHaveText('1');

  await page.locator('.shopping_cart_link').click();
  await expect(page.locator('.inventory_item_name')).toHaveText('Sauce Labs Bolt T-Shirt');
});

// 4. Checkout Flow & Form Validation (3 tests)
test('TC11: Validate required buyer fields on checkout step one', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-test="checkout"]').click();

  await page.locator('[data-test="continue"]').click();
  await expect(page.locator('[data-test="error"]')).toContainText('Error: First Name is required');

  await page.locator('[data-test="firstName"]').fill('Hashid');
  await page.locator('[data-test="continue"]').click();
  await expect(page.locator('[data-test="error"]')).toContainText('Error: Last Name is required');

  await page.locator('[data-test="lastName"]').fill('Rasheed');
  await page.locator('[data-test="continue"]').click();
  await expect(page.locator('[data-test="error"]')).toContainText('Error: Postal Code is required');
});

test('TC12: Verify item total, tax, and final total on checkout overview', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-test="checkout"]').click();

  await page.locator('[data-test="firstName"]').fill('Hashid');
  await page.locator('[data-test="lastName"]').fill('Rasheed');
  await page.locator('[data-test="postalCode"]').fill('75300');
  await page.locator('[data-test="continue"]').click();

  await expect(page).toHaveURL(/checkout-step-two\.html/);
  const itemTotalText = await page.locator('.summary_subtotal_label').innerText();
  const taxText = await page.locator('.summary_tax_label').innerText();
  const totalText = await page.locator('.summary_total_label').innerText();

  const itemTotal = parseFloat(itemTotalText.replace('Item total: $', ''));
  const tax = parseFloat(taxText.replace('Tax: $', ''));
  const total = parseFloat(totalText.replace('Total: $', ''));

  expect(itemTotal).toBeCloseTo(39.98, 2);
  expect(Number((itemTotal + tax).toFixed(2))).toBeCloseTo(total, 2);
});

test('TC13: Complete end-to-end checkout and verify order confirmation', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-test="checkout"]').click();

  await page.locator('[data-test="firstName"]').fill('Hashid');
  await page.locator('[data-test="lastName"]').fill('Rasheed');
  await page.locator('[data-test="postalCode"]').fill('75300');
  await page.locator('[data-test="continue"]').click();
  await page.locator('[data-test="finish"]').click();

  await expect(page).toHaveURL(/checkout-complete\.html/);
  await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
  await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
});

// 5. Navigation & Session Termination (2 tests)
test('TC14: Reset App State clears cart items and badge', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await expect(page.locator('.shopping_cart_badge')).toHaveText('1');

  await page.locator('#react-burger-menu-btn').click();
  await page.locator('[data-test="reset-sidebar-link"]').click();

  await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
});

test('TC15: Logout terminates session and blocks direct inventory access', async ({ page }) => {
  await loginAsStandardUser(page);

  await page.locator('#react-burger-menu-btn').click();
  await page.locator('[data-test="logout-sidebar-link"]').click();

  await expect(page).toHaveURL('https://www.saucedemo.com/');
  await expect(page.locator('[data-test="login-button"]')).toBeVisible();

  await page.goto('/inventory.html');
  await expect(page.locator('[data-test="error"]')).toContainText("You can only access '/inventory.html' when you are logged in");
});