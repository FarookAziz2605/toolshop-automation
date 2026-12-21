import {test, expect} from '../fixtures';

function verifySorting(content, order) {

    if (typeof content[0] === 'string') {
        content = content.map(value => value.toLowerCase());
    }

    const count = content.length;

    for (let i = 0; i < count - 1; i++) {
        const current = content[i];
        const next = content[i + 1];

        if (order === 'asc') {
            if (current > next) {
                return false;
            }
        } else if (order === 'desc') {
            if (current < next) {
                return false;
            }
        }
    }

    return true;
}

test('SORT-001 — Verify product names are sorted A to Z', async ({guestHome: productPage}) => {

    await productPage.applySort('name,asc');
    await expect(productPage.sortDropdown).toHaveValue('name,asc');

    const pageCount = Math.max(1, await productPage.getPageCount());

    const productNames = [];

    for (let i = 0; i < pageCount; i++) {

        await expect(productPage.titleContent.first()).toBeVisible();

        const names = (await productPage.titleContent.allTextContents())
            .map(name => name.trim());

        productNames.push(...names);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage('name,asc', i + 2);
        }
    }

    expect(productNames.length).toBeGreaterThan(0);
    expect(verifySorting(productNames, 'asc')).toBe(true);
});

test('SORT-002 — Verify product names are sorted Z to A', async ({guestHome: productPage}) => {

    await productPage.applySort('name,desc');
    await expect(productPage.sortDropdown).toHaveValue('name,desc');

    const pageCount = Math.max(1, await productPage.getPageCount());

    const productNames = [];

    for (let i = 0; i < pageCount; i++) {

        await expect(productPage.titleContent.first()).toBeVisible();

        const names = (await productPage.titleContent.allTextContents())
            .map(name => name.trim());

        productNames.push(...names);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage('name,desc', i + 2);
        }
    }

    expect(productNames.length).toBeGreaterThan(0);
    expect(verifySorting(productNames, 'desc')).toBe(true);
});

test('SORT-003 — Verify product prices are sorted High to Low', async ({guestHome: productPage}) => {

    await productPage.applySort('price,desc');
    await expect(productPage.sortDropdown).toHaveValue('price,desc');

    const pageCount = Math.max(1, await productPage.getPageCount());

    const productPrice = [];

    for (let i = 0; i < pageCount; i++) {

        await expect(productPage.priceContent.first()).toBeVisible();

        const prices = await productPage.getPrices(productPage.priceContent);

        productPrice.push(...prices);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage('price,desc', i + 2);
        }
    }

    expect(productPrice.length).toBeGreaterThan(0);
    expect(productPrice.every(Number.isFinite)).toBe(true);
    expect(verifySorting(productPrice, 'desc')).toBe(true);
});

test('SORT-004 — Verify product prices are sorted Low to High', async ({guestHome: productPage}) => {

    await productPage.applySort('price,asc');
    await expect(productPage.sortDropdown).toHaveValue('price,asc');

    const pageCount = Math.max(1, await productPage.getPageCount());

    const productPrice = [];

    for (let i = 0; i < pageCount; i++) {

        await expect(productPage.priceContent.first()).toBeVisible();

        const prices = await productPage.getPrices(productPage.priceContent);

        productPrice.push(...prices);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage('price,asc', i + 2);
        }
    }

    expect(productPrice.length).toBeGreaterThan(0);
    expect(productPrice.every(Number.isFinite)).toBe(true);
    expect(verifySorting(productPrice, 'asc')).toBe(true);
});

test('SORT-005 — Verify product CO2 ratings are sorted A to E', async ({guestHome: productPage}) => {

    await productPage.applySort('co2_rating,asc');
    await expect(productPage.sortDropdown).toHaveValue('co2_rating,asc');

    const pageCount = Math.max(1, await productPage.getPageCount());

    const productCo2Ratings = [];

    for (let i = 0; i < pageCount; i++) {

        await expect(productPage.co2Rating.first()).toBeVisible();

        const co2Ratings = (await productPage.co2Rating.allTextContents())
            .map(rating => rating.trim());

        productCo2Ratings.push(...co2Ratings);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage('co2_rating,asc', i + 2);
        }
    }

    expect(productCo2Ratings.length).toBeGreaterThan(0);

    expect(productCo2Ratings.every(rating =>
        productPage.validRatings.includes(rating)
    )).toBe(true);

    expect(verifySorting(productCo2Ratings, 'asc')).toBe(true);
});

test('SORT-006 — Verify product CO2 ratings are sorted E to A', async ({guestHome: productPage}) => {

    await productPage.applySort('co2_rating,desc');
    await expect(productPage.sortDropdown).toHaveValue('co2_rating,desc');

    const pageCount = Math.max(1, await productPage.getPageCount());

    const productCo2Ratings = [];

    for (let i = 0; i < pageCount; i++) {

        await expect(productPage.co2Rating.first()).toBeVisible();

        const co2Ratings = (await productPage.co2Rating.allTextContents())
            .map(rating => rating.trim());

        productCo2Ratings.push(...co2Ratings);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage('co2_rating,desc', i + 2);
        }
    }

    expect(productCo2Ratings.length).toBeGreaterThan(0);

    expect(productCo2Ratings.every(rating =>
        productPage.validRatings.includes(rating)
    )).toBe(true);

    expect(verifySorting(productCo2Ratings, 'desc')).toBe(true);
});