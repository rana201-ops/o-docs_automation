import { Page, expect } from '@playwright/test';

// LOCATORS: Profile menu, popup and table elements
const LOCATORS = {
    profileMenu: 'Profile menu',                   // Profile menu button
    profileMenuItem: 'Profile',                     // Profile menu option
    profileInformation: 'Profile Information',     // Profile popup heading
    table: 'table[role="table"]',                   // Profile information table
    closeButton: 'Close'                            // Close profile popup button
};

// TEST DATA: Expected profile information
const TEST_DATA = {
    firstName: 'Divya',                             // Expected first name
    middleName: '-',                                // Expected middle name
    lastName: 'Rana',                               // Expected last name
    email: process.env.EMAIL,                       // Expected email from .env
    role: 'Super Admin'                             // Expected user role
};

// PROFILE INFORMATION TEST
export async function profileInformationTest(page: Page) {

    console.log('\n👤 PROFILE INFORMATION VERIFICATION STARTED');

    // Step 1: Open Profile popup
    await page.getByRole('button', { name: LOCATORS.profileMenu }).click();
    await page.getByRole('menuitem', { name: LOCATORS.profileMenuItem }).click();

    // Step 2: Verify Profile Information heading
    await expect(page.getByText(LOCATORS.profileInformation, { exact: true })).toBeVisible();

    // Step 3: Get Actual Profile Data
    const table = page.locator(LOCATORS.table);

    const firstName = (await table.getByRole('row').filter({ hasText: 'First Name' }).locator('td').nth(1).innerText()).trim();
    const middleName = (await table.getByRole('row').filter({ hasText: 'Middle Name' }).locator('td').nth(1).innerText()).trim();
    const lastName = (await table.getByRole('row').filter({ hasText: 'Last Name' }).locator('td').nth(1).innerText()).trim();
    const email = (await table.getByRole('row').filter({ hasText: 'Email Address' }).locator('td').nth(1).innerText()).trim();
    const role = (await table.getByRole('row').filter({ hasText: 'Role' }).locator('td').nth(1).innerText()).trim();

    // Step 4: Verify Profile Information
    const profileData = [
        { field: 'First Name', expected: TEST_DATA.firstName, actual: firstName },
        { field: 'Middle Name', expected: TEST_DATA.middleName, actual: middleName },
        { field: 'Last Name', expected: TEST_DATA.lastName, actual: lastName },
        { field: 'Email', expected: TEST_DATA.email, actual: email },
        { field: 'Role', expected: TEST_DATA.role, actual: role }
    ];

    let profilePassed = true;

    for (const item of profileData) {

        console.log(`${item.field}: ${item.actual}`);

        if (item.actual !== item.expected) {
            console.log(`❌ ${item.field} Verification Failed.`);
            console.log(`Expected: ${item.expected}`);
            console.log(`Actual: ${item.actual}`);

            profilePassed = false;
        }
    }

    // Step 5: Final Verification Result
    if (profilePassed) {
        console.log('✅ PROFILE INFORMATION VERIFICATION PASSED.');
    } else {
        console.log('❌ PROFILE INFORMATION VERIFICATION FAILED.');
    }

    // Step 6: Close Profile popup
    await page.getByRole('button', { name: LOCATORS.closeButton }).click();

    return profilePassed;
}