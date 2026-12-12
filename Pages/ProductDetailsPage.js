import { expect } from "@playwright/test";

export class ProductDetailsPage {
    constructor (page) {
        this.productName= page.locator('[data-test="product-name"]');
        this.cardTitle= page.locator('.card-title');
        this.card= page.locator('.card');

        this.moreInformation = page.getByRole('link', {
            name: 'More information',
            exact: true
        });
        this.productDiscription = page.locator('#description');
        this.specTitle = page.locator('[data-test="specs-title"]');
        this.productSpec= page.locator('.spec-value');
        this.image = page.locator('.figure-img.img-fluid');
        this.quantity = page.locator('#quantity-input');
        this.decreaseQuantity= page.locator('#btn-decrease-quantity');
        this.increaseQuantity= page.locator('#btn-increase-quantity');
        this.toaster= page.locator('#toast-container');
        this.addToCart= page.locator('#btn-add-to-cart');
        this.favourites= page.locator('#btn-add-to-favorites');
        this.myFavourites= page.locator('[data-test="nav-my-favorites"]');
        this.menu= page.locator('#menu')
        this.favouriteCard= page.locator('.row.no-gutters')
        this.delete= page.locator('[data-test="delete"]')
        this.compareButton = page.locator('[data-test="add-to-compare"]');
        this.comparisonBar= page.locator('.comparison-bar');

    }

    async alterQuantity(locator) {
        await locator.click();
    }

    async addProductToCart() {
        await this.addToCart.click();
    }

    async addFavourite(){
        await this.favourites.click();
    }

    async removeFavourite(productName){
        await this.menu.click();
        await this.myFavourites.click();

        const product = this.favouriteCard.filter({hasText: productName});

        await product.locator(this.delete).click()

        await expect(product).toHaveCount(0);

    }

}

