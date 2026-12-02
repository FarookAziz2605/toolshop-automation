
import {test as base, expect} from '@playwright/test';
import { LoginPage } from './Pages/LoginPage';
import { ProductPage } from './Pages/ProductPage';
import { ProductDetailsPage } from './Pages/ProductDetailsPage';

export const test = base.extend({
    //Fixture 1 which always goes to login page
    loginPage: async({page}, use) => {
        const loginPageObject = new LoginPage(page);
        await loginPageObject.goto();
        await use(loginPageObject);
    },

    loggedIn: async({page}, use) => {
        //Straight login
        const loginPageObject = new LoginPage(page);
        await loginPageObject.goto();
        await loginPageObject.login(process.env.TEST_EMAIL, process.env.TEST_PASSWORD);

        // Verify successful login
        await expect(page).toHaveURL(/\/account/);

        await use(loginPageObject);
    },

    home: async({page, loggedIn}, use) => {
        
        const productPage = new ProductPage(page);
        await productPage.goHome();

        // Wait until at least one product card is visible
        await expect(productPage.productContent.first()).toBeVisible();
        await use(productPage);
        
    },

    productDetailsPage: async({page, home}, use) => {

    const productDetails = new ProductDetailsPage(page);

    await use(productDetails);

    },
})

export {expect} from '@playwright/test';