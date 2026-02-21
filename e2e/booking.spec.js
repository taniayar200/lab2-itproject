import { test, expect } from '@playwright/test';

test.describe('E2E Тестування UI', () => {
    test('Успішний флоу бронювання через інтерфейс', async ({ page }) => {
        // 1. Заходимо на наш локальний сайт
        await page.goto('http://localhost:3000');
        
        // 2. Вводимо номер місця в поле
        await page.fill('#deskInput', 'Desk-1');
        
        // 3. Натискаємо кнопку бронювання
        await page.click('#bookBtn');
        
        // 4. Перевіряємо, чи змінився статус на екрані (емуляція "чорної скриньки")
        await expect(page.locator('#status')).toHaveText('Pending...');
    });
});