
import { test, expect } from '../fixtures';

test('FILTER-001 — Verify Hand Tools category', async ({ page, guestHome: productPage }) => {

    test.setTimeout(60000)

    // Collect the subcategories dynamically
    await expect(
        productPage.handTools.locator(productPage.subCategoryNames).first()
    ).toBeVisible();

    const categoryNames = await productPage.getCategoryNames(productPage.handTools);
    expect(categoryNames.length).toBeGreaterThan(0);

    // Apply Hand Tools filter and wait for loading
    await productPage.applySelectFilter(productPage.handToolsCheckbox);

    const count = await productPage.getCount(productPage.productContent);

    for (let i = 0; i < count; i++) {
        await expect(productPage.productContent.nth(i)).toBeVisible();

        const product = productPage.productContent.nth(i);
        await expect(product).toHaveAttribute('href', /\/product\//);

        const productUrl = await product.getAttribute('href');

        await product.click();
        await expect(page).toHaveURL(new RegExp(productUrl));

        const categoryName = await productPage.getCategoryName();

        expect(categoryNames).toContain(categoryName);

        if (i < count - 1) {
            await productPage.goHome();
            await productPage.applySelectFilter(productPage.handToolsCheckbox);
        }

        console.log(`Checking product ${i + 1} of ${count}`);
    }
});

test('FILTER-002 — Individual subcategory', async ({ page, guestHome: productPage }) => {

    // Ensure subcategories are visible
    await expect(
        productPage.handTools.locator(productPage.subCategoryNames).first()
    ).toBeVisible();

    // Select Hammer and wait for the API response
    const expectedCategories = ['Hammer'];
    await productPage.applySubcategory(productPage.handTools, expectedCategories);

    const count = await productPage.getCount(productPage.productContent);

    for (let i = 0; i < count; i++) {

        const product = productPage.productContent.nth(i);

        await expect(product).toBeVisible();
        await expect(product).toHaveAttribute('href', /\/product\//);

        const expectedURL = await product.getAttribute('href');

        await product.click();
        await expect(page).toHaveURL(new RegExp(expectedURL));

        const categoryName = await productPage.getCategoryName();
        expect(categoryName).toBe(expectedCategories[0]);

        if (i < count - 1) {
            await productPage.goHome();

            await productPage.applySubcategory(productPage.handTools, expectedCategories);
        }
    }
});

test('FILTER-003 — Multiple subcategories', async ({ guestHome: productPage }) => {

    test.setTimeout(120000);

    await expect(
        productPage.handTools.locator(productPage.subCategoryNames).first()
    ).toBeVisible();

    const expectedCategories = ['Hammer', 'Pliers'];

    await productPage.applySubcategory(
        productPage.handTools,
        expectedCategories
    );

    await expect(
        productPage.handTools.getByRole('checkbox', {
            name: expectedCategories[0],
            exact: true
        })
    ).toBeChecked();

    await expect(
        productPage.handTools.getByRole('checkbox', {
            name: expectedCategories[1],
            exact: true
        })
    ).toBeChecked();
    let pageCount = await productPage.getPageCount();

    for (let i=0; i < pageCount; i++) {
        const product = productPage.productContent;
        await expect(product.nth(0)).toBeVisible();
        const count = await product.count();

        for (let j = 0; j < count; j++) {

            await expect(product.nth(j)).toBeVisible();
            await product.nth(j).click()

            const categoryName = await productPage.getCategoryName();
            expect(expectedCategories).toContain(categoryName);
            
            await productPage.goHome();
            await expect(productPage.handToolsCheckbox).toBeVisible();
            await productPage.applySubcategory(productPage.handTools, expectedCategories);
              
            // Restore current page
            if (i > 0) {
                await productPage.goToPage(i + 1);
            }
        }

        // Move to next page, if one exists
        if (i < pageCount - 1) {
            await productPage.goToPage(i + 2);
        }
        
    }
});

test('FILTER-004 — Clear all filters', async ({ guestHome: productPage }) => {


    const expectedCategories = ['Hammer', 'Pliers'];
    await expect(
        productPage.handTools.locator(productPage.subCategoryNames).first()
    ).toBeVisible();

    await productPage.applySubcategory(productPage.handTools, expectedCategories);
    await productPage.clearFilters();

    // Verify both checkboxes are unchecked
    for (const category of expectedCategories) {
        const checkbox = productPage.handTools.getByRole('checkbox', {
            name: category,
            exact: true
        });

        await expect(checkbox).not.toBeChecked();
    }

});

const brands = ['ForgeFlex Tools', 'MightyCraft Hardware'];

for (const brand of brands) {
    test(`FILTER-005 — Verify ${brand} filter`, async ({guestHome: productPage}) => {
        test.setTimeout(60000);
        const checkbox = productPage.page.getByRole('checkbox', {
            name: brand,
            exact: true
        });

        await expect(checkbox).toBeVisible();

        await productPage.applySelectFilter(checkbox);
        const count =  await productPage.getCount(productPage.productContent);

        for (let i=0; i < count; i++) {
            const product = productPage.productContent.nth(i);
            await expect(product).toBeVisible();
            await product.click();

            const currentBrand = await productPage.getBrandName();
            expect(brand).toBe(currentBrand);

            
            if (i < count - 1) {
                await productPage.goHome();
                await productPage.applySelectFilter(checkbox);
            }

        }

    })
};

test('FILTER-006 — Sustainability Filter', async({guestHome: productPage}) => {
    const checkbox = productPage.Sustainability;

    await expect(checkbox).toBeVisible();

    await productPage.applySelectFilter(checkbox, true);
    const count = await productPage.getCount(productPage.productContent);

    for (let i=0; i < count; i++) {
        const product = productPage.productContent.nth(i);
        await expect(product).toBeVisible();

        await expect(product.locator(productPage.ecoBadge)).toBeVisible();
    }
    
});