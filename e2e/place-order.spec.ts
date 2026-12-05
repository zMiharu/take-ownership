import { expect, test } from '@playwright/test';

// End-to-end: browse, add to cart, place an order, see the order code.
test('place an order end to end', async ({ page }) => {
  // 1. The home page shows the sample devices with grade and battery.
  await page.goto('/');
  const cards = page.getByTestId('product-card-d09');
  await expect(cards).toBeVisible();
  await expect(page.getByTestId('product-card-d03').getByText('Sold out')).toBeVisible();

  // 2. Search by name, ignoring case.
  await page.getByTestId('search-input').fill('MACBOOK');
  await expect(page.getByTestId('product-card-d01')).toBeVisible();
  await expect(page.getByTestId('product-card-d04')).toHaveCount(0);
  await page.getByTestId('search-input').fill('');

  // 3. Filter by category.
  await page.getByTestId('category-filter').selectOption('phu-kien');
  await expect(page.getByTestId('product-card-d01')).toHaveCount(0);
  await expect(page.getByTestId('product-card-d09')).toBeVisible();
  await page.getByTestId('category-filter').selectOption('');

  // 4. Product page: battery, stock, quantity picker, add to cart.
  await page.getByTestId('product-card-d09').click();
  await expect(page.getByTestId('stock-note')).toContainText('Còn');
  await page.getByTestId('quantity-input').fill('1');
  await page.getByTestId('add-to-cart').click();

  // 5. Header shows the item count.
  await expect(page.getByTestId('cart-count')).toHaveText('1');

  // 6. Cart: subtotal, shipping and total.
  await page.getByTestId('cart-link').click();
  await expect(page.getByTestId('cart-line-d09')).toBeVisible();
  // 190.000 subtotal, 30.000 shipping (below 500.000).
  await expect(page.getByText('190.000 ₫').first()).toBeVisible();
  await expect(page.getByText('30.000 ₫').first()).toBeVisible();

  // 7. Change the quantity.
  await page.getByTestId('cart-qty-d09').fill('2');
  await expect(page.getByTestId('cart-count')).toHaveText('2');

  // 8. Checkout: every field is required.
  await page.getByTestId('go-checkout').click();
  await page.getByTestId('place-order').click();
  await expect(page.getByText('Vui lòng nhập tên.')).toBeVisible();

  await page.getByTestId('checkout-name').fill('Trần Thị Mua');
  await page.getByTestId('checkout-phone').fill('0901234567');
  await page.getByTestId('checkout-email').fill('mua@example.com');
  await page.getByTestId('checkout-address').fill('12 Nguyễn Huệ, Quận 1, TP.HCM');
  await page.getByTestId('place-order').click();

  // 9. Confirmation: order code and total (2 x 190.000 = 380.000 + 30.000).
  await expect(page.getByTestId('order-code')).toContainText('TO-');
  await expect(page.getByText('410.000 ₫')).toBeVisible();

  // 10. The order appears in admin.
  await page.goto('/admin/orders');
  await expect(page.getByTestId('admin-orders-table')).toBeVisible();
  await expect(page.getByText('Trần Thị Mua').first()).toBeVisible();
  await expect(page.getByText('410.000 ₫').first()).toBeVisible();

  // 11. Stock went down (30 -> 28).
  await page.goto('/product/d09');
  await expect(page.getByTestId('stock-note')).toContainText('28');
});
