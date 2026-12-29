import { acceptDialog, expect, join, nav, otherMember, password, test } from './fixtures';

test('share Markdown with a second member without granting access to the link holder', async ({ page, newDevice }) => {
	test.setTimeout(60_000);
	const tools: string[] = [];
	page.context().on('request', (request) => {
		if (request.url().includes('/note-tools/')) tools.push(new URL(request.url()).pathname);
	});
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'share', {
			value: async (data: ShareData) => sessionStorage.setItem('note-share', JSON.stringify(data))
		});
	});
	await join(page);
	await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
	expect(tools).toEqual([]);
	await nav(page, 'Jednotka').click();
	await page.getByRole('link', { name: 'Poznámky', exact: true }).click();
	await page.getByRole('button', { name: 'Nová poznámka' }).click();
	await page.setViewportSize({ width: 360, height: 800 });
	await page.evaluate(() => { document.documentElement.style.fontSize = '22px'; });
	const title = page.getByLabel('Název', { exact: true });
	await title.fill('Příští školení');
	expect(await title.evaluate((input) => input.getBoundingClientRect().right <= innerWidth)).toBe(true);
	const text = page.getByRole('textbox', { name: 'Text poznámky' });
	await text.click();
	expect(tools).toContain('/note-tools/editor.js');
	await page.getByRole('button', { name: 'Nadpis', exact: true }).click();
	await page.keyboard.type('Příprava');
	await page.keyboard.press('Enter');
	await page.getByRole('button', { name: 'Odrážky' }).click();
	await page.getByRole('button', { name: 'Tučně' }).click();
	await page.keyboard.type('Přilba');
	await page.getByRole('button', { name: 'Náhled' }).click();
	await expect(page.getByRole('heading', { name: 'Příprava' })).toBeVisible();
	await page.getByRole('button', { name: 'Uložit poznámku' }).click();
	await expect(page).toHaveURL(/\/pozn\/[0-9a-f]{40}$/);
	const url = page.url();
	await expect(page.locator('article li strong')).toHaveText('Přilba');
	const id = url.split('/').pop();
	const stored = await page.request.get(
		'http://127.0.0.1:8080/v1/projects/demo-hasici/databases/(default)/documents/notes/' + id,
		{ headers: { Authorization: 'Bearer owner' } }
	);
	const { fields } = await stored.json();
	expect(Object.keys(fields).sort()).toEqual(['body', 'title', 'updatedAt']);
	expect(fields.body.stringValue).toContain('## Příprava');
	expect(fields.body.stringValue).toContain('**Přilba**');
	await page.getByRole('button', { name: 'Sdílet', exact: true }).click();
	expect(await page.evaluate(() => sessionStorage.getItem('note-share'))).toBe(JSON.stringify({ url }));
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.getByRole('button', { name: 'Kopírovat odkaz' }).click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
	await page.setViewportSize({ width: 360, height: 800 });
	await page.getByRole('button', { name: 'Zvětšit text' }).click();
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

	const article = page.getByRole('article');
	const back = page.getByRole('link', { name: 'Všechny poznámky' });
	await expect(page.getByRole('navigation')).toHaveCount(0);
	expect(await article.evaluate((el) => {
		const rect = el.getBoundingClientRect();
		return rect.left === 0 && rect.right === innerWidth;
	})).toBe(true);
	expect(await back.evaluate((el) => el.getBoundingClientRect().top))
		.toBeGreaterThanOrEqual(await article.evaluate((el) => el.getBoundingClientRect().bottom));
	await back.click();
	await expect(page).toHaveURL(/\/pozn$/);
	await expect(nav(page, 'Jednotka')).toBeVisible();
	await page.getByRole('link', { name: /Příští školení/ }).click();
	await expect(article.locator('li strong')).toHaveText('Přilba');

	const guest = await newDevice();
	const requests: string[] = [];
	guest.context().on('request', (r) => requests.push(new URL(r.url()).pathname));
	await guest.goto(url);
	await expect(guest.getByLabel('Heslo jednotky', { exact: true })).toBeVisible();
	await expect(guest.getByText('Příští školení')).toHaveCount(0);
	await guest.getByLabel('Heslo jednotky', { exact: true }).fill(password);
	await guest.getByRole('button', { name: 'Vstoupit' }).click();
	await guest.getByRole('button', { name: new RegExp(otherMember) }).click();
	await expect(guest.locator('article li strong')).toHaveText('Přilba');
	await guest.setViewportSize({ width: 1440, height: 1000 });
	const sheet = await guest.getByRole('article').evaluate((el) => {
		const rect = el.getBoundingClientRect();
		return {
			widthRem: rect.width / parseFloat(getComputedStyle(document.documentElement).fontSize),
			centerOffset: Math.abs(rect.left + rect.right - document.documentElement.clientWidth)
		};
	});
	expect(sheet.widthRem).toBeCloseTo(49.5);
	expect(sheet.centerOffset).toBeLessThan(1);
	expect(requests).toContain('/note-tools/reader.js');
	expect(requests).not.toContain('/note-tools/editor.js');
	await guest.evaluate(() => {
		Object.defineProperty(navigator, 'clipboard', { value: undefined });
	});
	await guest.getByRole('button', { name: 'Kopírovat odkaz' }).click();
	await expect(guest.getByLabel('Odkaz na poznámku')).toHaveValue(url);
	await guest.getByRole('button', { name: 'Upravit', exact: true }).click();
	await expect(guest.locator('[contenteditable] li strong')).toHaveText('Přilba');
	await guest.getByRole('textbox', { name: 'Text poznámky' }).fill('Nový termín');
	await guest.getByRole('button', { name: 'Uložit poznámku' }).click();
	await expect(guest.getByText('Nový termín')).toBeVisible();
	await expect(guest).toHaveURL(url);
	await page.getByRole('button', { name: 'Upravit', exact: true }).click();
	await page.getByRole('textbox', { name: 'Text poznámky' }).fill('Starý koncept');
	await page.getByRole('button', { name: 'Uložit poznámku' }).click();
	await expect(page.getByRole('alert')).toContainText('Někdo poznámku');
	acceptDialog(page);
	await page.getByRole('button', { name: 'Zrušit' }).click();
	await page.reload();
	await expect(page.getByText('Nový termín')).toBeVisible();
	acceptDialog(page);
	await page.getByRole('button', { name: 'Smazat', exact: true }).click();
	await expect(page.getByText('Zatím tu nejsou žádné poznámky.')).toBeVisible();
	await guest.reload();
	await expect(guest.getByRole('alert')).toContainText('Poznámka neexistuje.');
	await guest.getByRole('link', { name: 'Všechny poznámky' }).click();
	await expect(nav(guest, 'Jednotka')).toBeVisible();
});

test('the list also requires membership and invalid IDs show a safe error', async ({ page }) => {
	await page.goto('/pozn');
	await expect(page.getByRole('heading', { name: 'Přístup k jednotce' })).toBeVisible();
	await join(page, '/pozn');
	await page.goto('/pozn/neplatne');
	await expect(page.getByRole('alert')).toHaveText('Poznámka neexistuje.');
});
