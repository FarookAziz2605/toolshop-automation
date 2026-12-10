
import {test, expect} from '../fixtures';
import { ProductPage } from '../Pages/ProductPage';
import { ProductDetailsPage } from '../Pages/ProductDetailsPage';

async function selectFirstProduct(productPage, page) {
    // Selecting the first product

    await expect(productPage.titleContent.first()).not.toBeEmpty();

    await productPage.selectProduct(productPage.productContent.first());

    await expect(page).toHaveURL(/\/product\//);

}

async function getQuantity(locator) {
    await expect(locator).toBeVisible();
    const quantity = Number(await locator.inputValue());

    return quantity;

}

async function assertingFavourite(locator, toast_text) {
    await expect(locator).toBeVisible();
    await expect(locator).toContainText(toast_text);
}

async function getProductName(locator) {
    return await locator.first().innerText();
}
async function deleteFavourite(productDetails) {
    const productName = await getProductName(productDetails.productName);
    await productDetails.removeFavourite(productName);
}
test('PD-001 — Verify product description', async(
    {
        page, home: productPage, 
        productDetailsPage: productDetails
    }) => {

    await selectFirstProduct(productPage, page);

    await expect(productDetails.productDiscription).toBeVisible();
    await expect(productDetails.productDiscription)
    .toContainText(/\S/);
});

test('PD-002 — Verify product specifications', async(
    {
        page,
        home: productPage,
        productDetailsPage: productDetails
    }) => {

        await selectFirstProduct(productPage, page);

        await expect(productDetails.specTitle).toContainText('Specifications');
        await expect(productDetails.productSpec.first()).toBeVisible();

});

test ('PD-003 — Verify product image', async(
    {
        page, 
        home: productPage,
        productDetailsPage: productDetails

    }) => {
        await selectFirstProduct(productPage, page);
        await expect(productDetails.image).toBeVisible();
        await expect(productDetails.image).not.toHaveJSProperty('naturalWidth', 0);
});

test ('PD-004 — Verify default quantity', async (
    {
        page, 
        home: productPage,
        productDetailsPage: productDetails
    }) => {

        await selectFirstProduct(productPage, page);

        const quantity = await getQuantity(productDetails.quantity);

        await expect(productDetails.quantity).toHaveValue('1');
    
});

test('PD-005 — Verify increase and decrease quantity', async(
    {
        page,
        home: productPage,
        productDetailsPage: productDetails
    }) => {
        await selectFirstProduct(productPage, page);

        const before = await getQuantity(productDetails.quantity);

        //Increase Quantity
        await productDetails.alterQuantity(productDetails.increaseQuantity);

        let after = await getQuantity(productDetails.quantity);

        expect(after).toBe(before + 1);

        //Decrease Quantity
        await productDetails.alterQuantity(productDetails.decreaseQuantity);
        
        after = await getQuantity(productDetails.quantity);
        expect(after).toBe(before);

});

test('PD-006 — Verify minimum and maximum quantity', async(
    {
        page,
        home: productPage,
        productDetailsPage: productDetails

    }) => {
        await selectFirstProduct(productPage, page); 

        await expect(productDetails.quantity).toHaveValue('1');
        await productDetails.alterQuantity(productDetails.decreaseQuantity);
        let quantity = await getQuantity(productDetails.quantity);
        expect(quantity).toBe(1);

        await productDetails.quantity.fill('99');
        await expect(productDetails.quantity).toHaveValue('99');    
        await productDetails.alterQuantity(productDetails.increaseQuantity);
        await expect(productDetails.toaster).toBeVisible();
        await expect(productDetails.toaster).toContainText('You can order at most 99 of this product.');
        quantity = await getQuantity(productDetails.quantity);
        expect(quantity).toBe(99)
});

test('PD-007 — Verify Add to Cart (Logged In)', async(
    
    {
        page,
        home: productPage,
        productDetailsPage: productDetails 
        
    }) => {

        await selectFirstProduct(productPage, page); 
        await productDetails.addProductToCart();
        await expect(productDetails.toaster).toContainText('Product added to shopping cart.');

});

test('PD-008 — Verify guest favorite restriction', async(
    
    {
        page,
        loginPage
        
    }) => {
        const productDetails = new ProductDetailsPage(page);

        const productPage = new ProductPage(page);
        await productPage.goHome();

        await selectFirstProduct(productPage, page); 
        await productDetails.addFavourite();
        await expect(productDetails.toaster).toContainText('Unauthorized, can not add product to your favorite list.');

});

test('PD-009 — Verify add to favorites', async(
    {
        page,
        home: productPage,
        productDetailsPage: productDetails
        
    }) => {

        await selectFirstProduct(productPage, page);

        await productDetails.addFavourite();
        await assertingFavourite(productDetails.toaster, 'Product added to your favorites list.');


        //The Cleanup
        await deleteFavourite(productDetails);
        

    });

test ('PD-010 — Verify duplicate favorite', async(
    {
            
    page,
    home: productPage,
    productDetailsPage: productDetails
            
    }) => {

    await selectFirstProduct(productPage, page);

    await productDetails.addFavourite();
    await assertingFavourite(productDetails.toaster, 'Product added to your favorites list.');

    await productDetails.addFavourite();
    await assertingFavourite(productDetails.toaster, 'Product already in your favorites list.');
    await deleteFavourite(productDetails);
        

    });

test('PD-011 — Verify Add to Compare', async(
    {
            
    page,
    home: productPage,
    productDetailsPage: productDetails
            
    }) => {

        await selectFirstProduct(productPage, page);
        await productDetails.compareButton.click();
        await productPage.goHome();
        await expect(productDetails.comparisonBar).toBeVisible();
        await page.locator('[data-test="clear-comparison"]').click();
    });

    test('PD-012 — Verify related product navigation and More Information', async(
    {
            
    page,
    productDetailsPage: productDetails
            
    }) => {

        const productPage = new ProductPage(page);
        await selectFirstProduct(productPage, page);

        const cardName= await getProductName(productDetails.cardTitle);

        await expect(productDetails.card.first()).toBeVisible();
        await productDetails.moreInformation.first().click();
        const productName = await page.locator('[data-test="product-name"]').innerText();
        await expect(productDetails.productName).toHaveText(cardName);

        await expect(productDetails.moreInformation.first()).toBeVisible();
        await productDetails.moreInformation.first().click();
        
    });
