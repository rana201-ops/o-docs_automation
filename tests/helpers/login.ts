
import { expect, Page } from '@playwright/test';

// LOCATORS: Application elements, validation messages, and expected URLs
const LOGIN_LOCATORS = {
    applicationUrl: 'https://qa.outamatedocs.com/',          // OutamateDocs application URL

    email: 'Email, phone, or Skype',                         // Microsoft email input placeholder
    password: 'input[name="passwd"]',                        // Microsoft password input field

    signInButton: '#idSIButton9',                            // Microsoft Sign In button
    nextButton: 'Next',                                      // Microsoft Next button
    yesButton: 'Yes',                                        // Microsoft confirmation button

    emailValidation: '#usernameError',                       // Empty email validation element
    passwordValidation: '#passwordError',                    // Empty password validation element

    clients: 'Clients',                                      // Client Selection page heading
    outamateDocs: 'OutamateDocs',                            // OutamateDocs client option

    clientPageUrl: 'https://qa.outamatedocs.com/#/app/switch-client', // Expected Client Selection page URL
    dashboardUrl: 'https://qa.outamatedocs.com/#/app/dashboard',      // Expected Dashboard page URL

    pageNotFound: 'h1.text-4xl.font-bold.text-primary'       // 404 Page Not Found heading
};

// TEST DATA
const LOGIN_DATA = {
    email: process.env.EMAIL,
    password: process.env.PASSWORD
};

// LOGIN TEST
export async function loginTest(page: Page) {

    console.log('\n🔐 LOGIN & DASHBOARD VERIFICATION STARTED');

    try {
        // Step 1: Open application
        await page.goto(LOGIN_LOCATORS.applicationUrl);

        // Step 2: Verify empty email validation
        try {
            const emailInput = page.getByPlaceholder(LOGIN_LOCATORS.email);
            const nextButton = page.getByRole('button', {name: LOGIN_LOCATORS.nextButton});

            await emailInput.clear();
            await nextButton.click();

            const emailValidation = page.locator(LOGIN_LOCATORS.emailValidation);

            await expect(emailValidation).toHaveCount(1);

            console.log('✅ Empty email validation verified.');

        } catch (error) {
            console.error('❌ FAIL: Empty email validation failed.');
            console.error(error);
            throw error;
        }

        // Step 3: Enter correct email and click Next
        await page.getByPlaceholder(LOGIN_LOCATORS.email).fill(LOGIN_DATA.email!);

        const nextButton = page.getByRole('button', {name: LOGIN_LOCATORS.nextButton});

        await expect(nextButton).toBeEnabled();
        await nextButton.click();

        await expect(page.locator(LOGIN_LOCATORS.password)).toBeVisible();

        console.log('✅ email entered successfully.');

        // Step 4: Verify empty password validation
        try {
            const passwordInput = page.locator(LOGIN_LOCATORS.password);
            const signInButton = page.locator(LOGIN_LOCATORS.signInButton);

            await passwordInput.clear();
            await signInButton.click();

            const passwordValidation = page.locator(LOGIN_LOCATORS.passwordValidation);

            await expect(passwordValidation).toHaveCount(1);

            console.log('✅ Empty password validation verified.');

        } catch (error) {
            console.error('❌ Empty password validation failed.');
            console.error(error);
            throw error;
        }

        // Step 5: Enter correct password and Sign in
        await page.locator(LOGIN_LOCATORS.password).fill(LOGIN_DATA.password!);
        await page.locator(LOGIN_LOCATORS.signInButton).click();

        console.log('✅ password entered successfully.');

        // Step 6: Confirm Microsoft sign-in
        await page.getByRole('button', {name: LOGIN_LOCATORS.yesButton,exact: true}).click();

        // Step 7: Verify Client Selection page
        await page.waitForURL(LOGIN_LOCATORS.clientPageUrl, {timeout: 60000});
        expect(page.url()).toBe(LOGIN_LOCATORS.clientPageUrl);
        await expect(page.getByText(LOGIN_LOCATORS.clients, { exact: true }) ).toHaveCount(1);

        console.log('✅ Client Selection page verified.');

        // Step 8: Select OutamateDocs client
        await page.getByText(LOGIN_LOCATORS.outamateDocs, {exact: true}).click();

        // Step 9: Verify Dashboard
        await page.waitForURL(LOGIN_LOCATORS.dashboardUrl, {timeout: 60000});

        expect(page.url()).toBe(LOGIN_LOCATORS.dashboardUrl);

        console.log('✅ OutamateDocs client selected.');
        console.log('✅ Dashboard verified.');
        console.log('LOGIN & DASHBOARD VERIFICATION PASSED.\n');

    } catch (error) {

        const actualErrorMessage = await page.locator(LOGIN_LOCATORS.pageNotFound).textContent().catch(() => null);

        if (actualErrorMessage === '404 - Page Not Found') {
            console.error('❌ 404 - PAGE NOT FOUND.');
        } else {
            console.error('❌ LOGIN & DASHBOARD VERIFICATION FAILED.');
        }

        console.error(error);
        throw error;
    }
}
