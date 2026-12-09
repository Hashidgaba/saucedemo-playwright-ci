# SauceDemo Playwright CI/CD Pipeline

Automated end-to-end test suite for **SauceDemo** (`https://www.saucedemo.com`) using **Playwright (`@playwright/test`)**, **GitHub Actions**, and **GitHub Pages**.

## Published Test Report & CI/CD Links
- **Live Playwright HTML Report (GitHub Pages):** https://hashidgaba.github.io/saucedemo-playwright-ci/
- **Baseline Passing `main` Run:** https://github.com/Hashidgaba/saucedemo-playwright-ci/actions/runs/48363792794
- **Baseline Tested Commit ID:** b2f9fcf
- **Pull Request Check Run / PR:** https://github.com/Hashidgaba/saucedemo-playwright-ci/pull/1
- **Deliberate Failed Run (Artifact & Skipped Deploy):** https://github.com/Hashidgaba/saucedemo-playwright-ci/actions
- **Latest Restored Passing `main` Run:** https://github.com/Hashidgaba/saucedemo-playwright-ci/actions
- **Latest Deployed Commit ID:** `1ed39223e18171acf0f6a8f1267441c0d57961e3`

## Test Suite Coverage (`tests/saucedemo.spec.js` — 15 Tests)
1. **Authentication & Session Access (`TC01`–`TC03`)**: Valid login, invalid password rejection, and locked-out user error handling.
2. **Inventory & Product Discovery (`TC04`–`TC07`)**: 6 product cards validation, price low-to-high sorting, name Z-to-A sorting, and product detail navigation.
3. **Cart Management (`TC08`–`TC10`)**: Adding multiple items with badge count, removing items on cart page, and cart persistence across reload/navigation.
4. **Checkout Flow & Form Validation (`TC11`–`TC13`)**: Required buyer field validation, subtotal/tax/total verification, and end-to-end order confirmation.
5. **Navigation & Session Termination (`TC14`–`TC15`)**: Reset App State clearing cart/badge, and logout blocking direct `/inventory.html` access.

## Running Tests Locally
```bash
npm ci
npm test