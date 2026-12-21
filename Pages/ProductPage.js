
import { expect } from '@playwright/test';

export class ProductPage {
    constructor(page) {
        this.page = page;

        this.homePage = page.locator('[data-test="nav-home"]');
        this.productContent = page.locator('.card');
        this.imageContent = page.locator('.card-img-wrapper img');
        this.titleContent = page.locator('.card-title');
        this.priceContent = page.locator('[data-test="product-price"]');
        this.co2Badge = page.locator('[data-test="co2-rating-badge"]');
        this.co2Rating = page.locator('.co2-letter.active');
        this.validRatings = ['A', 'B', 'C', 'D', 'E'];
        this.environmentScale = "A = most environmentally friendly, E = higher environmental impact";

        // Filters Locators
        // The actual checkbox
        this.handToolsCheckbox = page.getByRole('checkbox', {
            name: 'Hand Tools',
            exact: true
        });
        this.ForgeFlexToolsCheckbox = page.getByRole('checkbox', {
            name: 'ForgeFlex Tools', 
            exact: true
        });
        this.MightyCraftHardwareCheckbox = page.getByRole('checkbox', {
            name: 'MightyCraft Hardware',
            exact: true
        });

        this.Sustainability = page.getByRole('checkbox',{
            name: 'Show only eco-friendly products',
            exact: true
        });

        // The parent container containing subcategories
        this.handTools = this.handToolsCheckbox.locator('xpath=../..');

        this.category = page.locator('[aria-label="category"]');
        this.brand = page.locator('[aria-label="brand"]');

        this.subCategoryNames = 'ul fieldset > div.checkbox > label';

        //pagination
        this.nextPage = page.locator('[data-test="pagination-next"]');
        this.nextPageContainer = this.nextPage.locator('xpath=..');

        //Reset
        this.resetFilter = page.locator('[data-test="search-reset"]');

        //Eco badge
        this.ecoBadge = '[data-test="eco-badge"]'

        //Sorting
        this.sortDropdown = page.locator('[data-test="sort"]');
        

    }

    async goHome() {
        await this.homePage.click();
    }

    async getCount(locator) {
        const count = await locator.count();
        return count;
    }

    async getPrices(locator) {
        const pricesInText = await locator.allTextContents();
        const prices = pricesInText.map(price => Number(price.replace('$', '')));

        return prices;
    }

    async selectProduct(locator) {
        await locator.click();
    }

    async selectFilter(locator) {
        await locator.check();
        await expect(locator).toBeChecked();
    }

    async applySelectFilter(checkbox, sustainability = false) {
        const filterId = await checkbox.inputValue();

        const [response] = await Promise.all([
            this.page.waitForResponse(response => {
                const request = response.request();

                if (
                    response.url() !== 'https://api.practicesoftwaretesting.com/products' ||
                    request.method() !== 'QUERY' ||
                    response.status() !== 200
                ) {
                    return false;
                }

                const payload = request.postDataJSON();

                if (sustainability) {
                    return payload?.eco_friendly === 'true';
                }

                return Object.values(payload ?? {}).some(value =>
                    String(value).split(',').includes(filterId)
                );
            }),
            this.selectFilter(checkbox)
        ]);

        const result = await response.json();
        const products = result.data;

        expect(products.length).toBeGreaterThan(0);
        await expect(this.productContent).toHaveCount(products.length);
        await expect(this.productContent.first()).toHaveAttribute(
            'href',
            `/product/${products[0].id}`
        );
    }

    async getCategoryName() {
        const categoryName = (await this.category.innerText()).trim();
        return categoryName;
    }

    async getBrandName() {
        const brandName = (await this.brand.innerText()).trim();
        return brandName;
    }
    

    async getCategoryNames(mainLocator) {
        const subcategories = mainLocator.locator(this.subCategoryNames);

        const categoryNames = (await subcategories.allTextContents())
            .map(name => name.trim());

        return categoryNames;
    }

    async selectSubcategory(parentCategory, categoryName) {
        const checkbox = parentCategory.getByRole('checkbox', {
            name: categoryName,
            exact: true
        });

        await checkbox.check();
        await expect(checkbox).toBeChecked();
    }

    
    async applySubcategory(parentCategory, categoryNames) {
        const count = categoryNames.length;
        const selectedIds = [];
        for (let i= 0; i < count ; i++) {
            const checkbox = parentCategory.getByRole('checkbox', {
            name: categoryNames[i],
            exact: true
        });

        const categoryId = await checkbox.inputValue();
        selectedIds.push(categoryId);

        const [response] = await Promise.all([
            this.page.waitForResponse(response => {
                const request = response.request();

                if (
                    response.url() !== 'https://api.practicesoftwaretesting.com/products' ||
                    request.method() !== 'QUERY' ||
                    response.status() !== 200
                ) {
                    return false;
                }

                return request.postDataJSON()?.by_category === selectedIds.join(',');
            }),
            this.selectSubcategory(parentCategory, categoryNames[i])
        ]);

        const result = await response.json();
        const products = result.data;

        expect(products.length).toBeGreaterThan(0);

        await expect(this.productContent).toHaveCount(products.length);

        await expect(this.productContent.first()).toHaveAttribute(
            'href',
            `/product/${products[0].id}`
        );
        }
    }


    async hasNextPage() {
        if (await this.nextPage.count() == 0) {
            return false;
        }
        return !(await this.nextPageContainer.evaluate(
        element => element.classList.contains('disabled')
        ));
    }

    async goToNextPage() {
        await this.nextPage.click();
    }

    async goToPage(number) {
        await this.page.getByRole('button', {
            name: `Page-${number}`,
            exact: true
        }).click();
    }

    async getPageCount() {
        const pageButtons = this.page.locator('button[aria-label^="Page-"]');
        return await pageButtons.count();
    }

    async clearFilters() {
        await this.resetFilter.click();
    }

    async applySort(sortValue) {

        const [response] = await Promise.all([
            this.page.waitForResponse(response => {

                const request = response.request();

                if (
                    response.url() !== 'https://api.practicesoftwaretesting.com/products' ||
                    request.method() !== 'QUERY' ||
                    response.status() !== 200
                ) {
                    return false;
                }

                const payload = request.postDataJSON();

                return payload?.sort === sortValue &&
                    payload?.page === '0';
            }),

            this.sortDropdown.selectOption(sortValue)
        ]);

        const result = await response.json();
        const products = result.data;

        expect(products.length).toBeGreaterThan(0);

        const names = products.map(product => product.name.trim());

        await expect(this.titleContent).toHaveText(names);
    }

    async goToNextSortedPage(sortValue, pageNumber) {

        const [response] = await Promise.all([
            this.page.waitForResponse(response => {

                const request = response.request();

                if (
                    response.url() !== 'https://api.practicesoftwaretesting.com/products' ||
                    request.method() !== 'QUERY' ||
                    response.status() !== 200
                ) {
                    return false;
                }

                const payload = request.postDataJSON();

                

                return payload?.sort === sortValue &&
                    payload?.page === String(pageNumber);
            }),

            this.goToNextPage()
        ]);

        const result = await response.json();
        const products = result.data;

        expect(products.length).toBeGreaterThan(0);

        const names = products.map(product => product.name.trim());

        await expect(this.titleContent).toHaveText(names);
    }
}


