import {test, expect} from '../fixtures';

test('SEARCH-001: Testing the search functionality', async ({guestHome: productPage}) => {
    await expect(productPage.titleContent.first()).toContainText(/\S/);
    const pageCount = Math.max(1, await productPage.getPageCount());

    const productNames = [];
    
    for (let i = 0; i < pageCount; i++) {
        await expect(productPage.titleContent.first()).toBeVisible();
        productNames.push((await productPage.titleContent.first().textContent()).trim());

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage(undefined, i + 2);
        }
    }

    console.log('Product Names:', productNames);

    for (let i = 0; i < productNames.length; i++) {
        const productName = productNames[i];
        await productPage.searchProduct(productName);

        await expect(productPage.titleContent.first()).toBeVisible();

        const names = (await productPage.titleContent.allTextContents())
            .map(name => name.trim());

        expect(names).toContain(productName);
        
        await productPage.clearFilters();
        await expect(productPage.searchInput).toHaveValue('');
    }
});

test('PRICE-001: Verify default price filtering', async ({guestHome: productPage}) => {
    await expect(productPage.titleContent.first()).toContainText(/\S/);

    const pageCount = Math.max(1, await productPage.getPageCount());
    const productPrices = [];

    await productPage.getPriceRange();
    //Checking that the default price range is set correctly
    expect(productPage.min).toBe(1);
    expect(productPage.max).toBe(100);

    for (let i= 0; i < pageCount; i++) {
        await expect(productPage.titleContent.first()).toBeVisible();
        const prices = await productPage.getPrices(productPage.priceContent);
        productPrices.push(...prices);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage(undefined, i + 2);
        }
    }

    expect(productPage.min).toBe(1);
    expect(productPage.max).toBe(100);

    expect(productPrices.length).toBeGreaterThan(0);
    expect(productPrices.every(Number.isFinite)).toBe(true);

    expect(productPrices.every(price => price >= productPage.min && price <= productPage.max)).toBe(true);
})

test('PRICE-002: Verify changing both slider handles', async ({guestHome: productPage}) => {

    await expect(productPage.titleContent.first()).toContainText(/\S/);


    await productPage.getPriceRange();
    //Checking that the default price range is set correctly
    expect(productPage.min).toBe(1);
    expect(productPage.max).toBe(100);


    await productPage.setPriceRange(100, 200);

    const pageCount = Math.max(1, await productPage.getPageCount());
    const productPrices = [];

    for (let i= 0; i < pageCount; i++) { 
        await expect(productPage.titleContent.first()).toBeVisible();
        const prices = await productPage.getPrices(productPage.priceContent);
        productPrices.push(...prices);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage(undefined, i + 2);
        }
    }

    expect(productPrices.length).toBeGreaterThan(0);
    expect(productPrices.every(Number.isFinite)).toBe(true);
    expect(productPrices.every(price => price >= productPage.min && price <= productPage.max)).toBe(true);
});

test('PRICE-003: Verify expanding to the maximum range', async ({guestHome: productPage}) => {

    await expect(productPage.titleContent.first()).toContainText(/\S/);

    await productPage.getPriceRange();
    //Checking that the default price range is set correctly
    expect(productPage.min).toBe(1);
    expect(productPage.max).toBe(100);

    await productPage.setPriceRange(1, 200);

    const pageCount = Math.max(1, await productPage.getPageCount());
    const productPrices = [];

    for (let i= 0; i < pageCount; i++) {
        await expect(productPage.titleContent.first()).toBeVisible();
        const prices = await productPage.getPrices(productPage.priceContent);
        productPrices.push(...prices);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage(undefined, i + 2);
        }
    }

    expect(productPrices.length).toBeGreaterThan(0);
    expect(productPrices.every(Number.isFinite)).toBe(true);
    expect(productPrices.every(price => price >= productPage.min && price <= productPage.max)).toBe(true);

})

test('PRICE-004: Verify narrowing the range from both sides', async ({guestHome: productPage}) => {

    await expect(productPage.titleContent.first()).toContainText(/\S/);

    await productPage.getPriceRange();
    //Checking that the default price range is set correctly
    expect(productPage.min).toBe(1);
    expect(productPage.max).toBe(100);

    await productPage.setPriceRange(20, 40);

    const pageCount = Math.max(1, await productPage.getPageCount());
    const productPrices = [];

    for (let i= 0; i < pageCount; i++) {
        await expect(productPage.titleContent.first()).toBeVisible();
        const prices = await productPage.getPrices(productPage.priceContent);
        productPrices.push(...prices);

        if (i < pageCount - 1) {
            await productPage.goToNextSortedPage(undefined, i + 2);
        }
    }

    expect(productPrices.length).toBeGreaterThan(0);
    expect(productPrices.every(Number.isFinite)).toBe(true);
    expect(productPrices.every(price => price >= productPage.min && price <= productPage.max)).toBe(true);

})