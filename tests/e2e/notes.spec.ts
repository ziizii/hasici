import { acceptDialog, expect, join, nav, otherMember, password, seedNote, test } from './fixtures';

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
	await expect(page).toHaveURL(/\/pozn\/[0-9a-f]{6}$/);
	const url = page.url();
	await expect(page.locator('article li strong')).toHaveText('Přilba');
	const prefix = url.split('/').pop()!;
	const stored = await page.request.get(
		'http://127.0.0.1:8080/v1/projects/demo-hasici/databases/(default)/documents/notes',
		{ headers: { Authorization: 'Bearer owner' } }
	);
	const { documents } = await stored.json();
	expect(documents).toHaveLength(1);
	const { fields, name } = documents[0];
	const id = name.split('/').pop();
	expect(id).toMatch(/^[0-9a-f]{40}$/);
	expect(id.startsWith(prefix)).toBe(true);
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

test('legacy links and arbitrary unique prefixes share a six-character URL', async ({ page }) => {
	const id = 'a0b1c2'.padEnd(40, 'f');
	await seedNote(id, 'Původní zápis');
	await join(page, '/pozn');
	await expect(page.getByRole('link', { name: /Původní zápis/ })).toHaveAttribute('href', '/pozn/a0b1c2');
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
	for (const suffix of [id, 'a', 'A0B1', id.slice(0, 39)]) {
		await page.goto('/pozn/' + suffix);
		await expect(page.getByRole('heading', { name: 'Původní zápis' })).toBeVisible();
		await page.getByRole('button', { name: 'Kopírovat odkaz' }).click();
		expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(new URL('/pozn/a0b1c2', page.url()).href);
	}
	await page.goto('/pozn/a0b1c2e');
	await expect(page.getByRole('alert')).toHaveText('Poznámka neexistuje.');
});

test('colliding note prefixes extend only as far as necessary and never pick a first match', async ({ page }) => {
	const first = 'abcdef10'.padEnd(40, '0');
	await seedNote(first, 'První zápis');
	await seedNote('abcdef11'.padEnd(40, '0'), 'Druhý zápis');
	await seedNote('abcdef2'.padEnd(40, '0'), 'Třetí zápis');
	await join(page, '/pozn');
	await expect(page.getByRole('link', { name: /První zápis/ })).toHaveAttribute('href', '/pozn/abcdef10');
	await expect(page.getByRole('link', { name: /Třetí zápis/ })).toHaveAttribute('href', '/pozn/abcdef2');
	for (const prefix of ['abcdef', 'abcdef1']) {
		await page.goto('/pozn/' + prefix);
		await expect(page.getByRole('alert')).toContainText('více poznámkám');
		await expect(page.getByRole('article')).toHaveCount(0);
	}
	await page.goto('/pozn/' + first);
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.getByRole('button', { name: 'Kopírovat odkaz' }).click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(new URL('/pozn/abcdef10', page.url()).href);
	await page.goto('/pozn/abcdef11');
	await expect(page.getByRole('heading', { name: 'Druhý zápis' })).toBeVisible();
	acceptDialog(page);
	await page.getByRole('button', { name: 'Smazat', exact: true }).click();
	await expect(page.getByRole('link', { name: /První zápis/ })).toHaveAttribute('href', '/pozn/abcdef1');
	await page.goto('/pozn/abcdef11');
	await expect(page.getByRole('alert')).toHaveText('Poznámka neexistuje.');
});
