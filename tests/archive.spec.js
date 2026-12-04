import { test, expect } from '@playwright/test';

test('controlled paging, filter reset and empty state', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('article')).toHaveCount(6);
  await expect(page.getByRole('button',{name:'First',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Last',exact:true}).click();
  await expect(page.locator('article')).toHaveCount(3);
  await expect(page.getByRole('button',{name:'Next',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Previous',exact:true}).click();
  await expect(page.locator('output').filter({hasText:'Page'})).toHaveText('Page 2 of 3');
  await page.getByLabel('Player',{exact:true}).selectOption('Kite');
  await expect(page.locator('output').filter({hasText:'Page'})).toHaveText('Page 1 of 1');
  await page.getByLabel('Tag',{exact:true}).selectOption('Calibration');
  await expect(page.getByText('No records match these filters.')).toBeVisible();
  await page.getByLabel('Tag',{exact:true}).selectOption('');
  await page.getByLabel('Page size').selectOption('3');
  await expect(page.locator('article')).toHaveCount(3);
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await expect(page.locator('article')).toHaveCount(2);
  await page.getByRole('button',{name:'First',exact:true}).click();
  await expect(page.locator('article')).toHaveCount(3);
});
test('columns respond to container width at fixed viewport', async ({ page }) => {
  await page.setViewportSize({width:1440,height:850});
  await page.goto('/');
  for (const [width,columns] of [[320,1],[650,2],[980,3]]) {
    await page.locator('.archive').evaluate((el,w) => { el.style.width = w + 'px'; }, width);
    expect(await page.locator('.records').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(columns);
  }
});
