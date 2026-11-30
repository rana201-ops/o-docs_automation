
import { expect, Page } from '@playwright/test';

// LOCATORS: Application elements, validation messages and expected URLs
const LOGIN_LOCATORS = {
    applicationUrl: 'https://qa.outamatedocs.com/',                  // Application URL

    email: 'Email, phone, or Skype',                                 // Microsoft email input
    password: 'input[name="passwd"]',                                // Microsoft password input
    nextButton: 'Next',                                              // Next button
    signInButton: '#idSIButton9',                                    // Sign In button
    yesButton: 'Yes',                                                // Microsoft confirmation button

    emailValidation: '#usernameError',                               // Empty email validation message
    passwordValidation: '#passwordError',                            // Empty password validation message

    clients: 'Clients',                                              // Client Selection heading
    outamateDocs: 'OutamateDocs',                                    // OutamateDocs client option

    clientPageUrl: 'https://qa.outamatedocs.com/#/app/switch-client', // Client Selection URL
    dashboardUrl: 'https://qa.outamatedocs.com/#/app/dashboard',      // Dashboard URL

    dashboardHeading: 'span.nav-label',                              // Dashboard text in sidebar
};

// TEST DATA: Credentials from .env file
const LOGIN_DATA = {
    email: process.env.EMAIL,                                        // Email from .env
    password: process.env.PASSWORD                                  // Password from .env
};

// LOGIN TEST
export async function loginTest(page: Page) {

    console.log('\n🔐 LOGIN & DASHBOARD VERIFICATION STARTED');

    // Step 1: Open Application
    await page.goto(LOGIN_LOCATORS.applicationUrl);

    // Step 2: Verify Empty Email Validation
    const emailInput = page.getByPlaceholder(LOGIN_LOCATORS.email);
    const nextButton = page.getByRole('button', {name: LOGIN_LOCATORS.nextButton});

    await emailInput.clear();
    await nextButton.click();

    const emailError = page.locator(LOGIN_LOCATORS.emailValidation);
    const emailValidationPassed = await emailError.isVisible();

    if (emailValidationPassed) {
        console.log('✅ Empty Email Validation Verified.');
    } else {
        console.log('❌ Empty Email Validation Failed.');
    }

    expect(emailValidationPassed).toBe(true);

    // Step 3: Enter Email
    await emailInput.fill(LOGIN_DATA.email!);
    await nextButton.click();

    const passwordInput = page.locator(LOGIN_LOCATORS.password);
    await expect(passwordInput).toBeAttached();

    // Step 4: Verify Empty Password Validation
    const signInButton = page.locator(LOGIN_LOCATORS.signInButton);

    await passwordInput.clear();
    await signInButton.click();

    const passwordError = page.locator(LOGIN_LOCATORS.passwordValidation);
    const passwordValidationPassed = await passwordError.isVisible();

    if (passwordValidationPassed) {
        console.log('✅ Empty Password Validation Verified.');
    } else {
        console.log('❌ Empty Password Validation Failed.');
    }

    expect(passwordValidationPassed).toBe(true);

    // Step 5: Enter Password and Sign In
    await passwordInput.fill(LOGIN_DATA.password!);
    await signInButton.click();

    // Step 6: Confirm Microsoft Sign In
    await page.getByRole('button', {name: LOGIN_LOCATORS.yesButton,exact: true}).click();

   // Step 7: Verify Client Selection Page
await expect(page).toHaveURL(LOGIN_LOCATORS.clientPageUrl);

const clientHeading = page.getByText(LOGIN_LOCATORS.clients, { exact: true });
await expect(clientHeading).toBeVisible({ timeout: 30000 });

// Step 8: Select OutamateDocs Client
await page.getByText(LOGIN_LOCATORS.outamateDocs, { exact: true }).click();

// Step 9: Verify Dashboard URL and Heading
await expect(page).toHaveURL(LOGIN_LOCATORS.dashboardUrl);

const dashboardHeading = page.locator(LOGIN_LOCATORS.dashboardHeading)
    .filter({ hasText: /^Dashboard$/ });

const dashboardPassed = await dashboardHeading.isVisible() &&
    await dashboardHeading.innerText() === 'Dashboard';

if (dashboardPassed) {
    console.log('✅ LOGIN SUCCESSFULLY.');
    console.log('✅ DASHBOARD VERIFIED.');
    console.log('LOGIN & DASHBOARD VERIFICATION PASSED.\n');
} else {
    console.log('❌ LOGIN FAILED.');
    console.log('❌ DASHBOARD NOT VERIFIED.');
    console.log('❌ LOGIN & DASHBOARD VERIFICATION FAILED.');
}

expect(dashboardPassed).toBe(true);
}
