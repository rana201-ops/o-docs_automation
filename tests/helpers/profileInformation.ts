
import { Page, expect } from '@playwright/test';

// LOCATORS
const LOCATORS = {
    profileMenu: 'Profile menu',                         // Profile menu button
    profileMenuItem: 'Profile',                          // Profile menu option
    profileInformation: 'Profile Information',           // Popup heading
    table: 'table[role="table"]',                        // Profile information table
    closeButton: 'Close'                                 // Close button
};

// TEST_DATA
const TEST_DATA = {
    firstName: 'Divya',
    middleName: '-',
    lastName: 'Rana',
    email: process.env.EMAIL,
    role: 'Super Admin'
};

// Main function: Verify Profile Information
export async function profileInformationTest(page: Page) {

    console.log('\n👤 PROFILE INFORMATION VERIFICATION STARTED');

    try {

        // Step 1: Open the Profile popup
        await page.getByRole('button', { name: LOCATORS.profileMenu }).click();
        await page.getByRole('menuitem', { name: LOCATORS.profileMenuItem }).click();

        // Step 2: Verify Profile Information heading
        await expect(page.getByText(LOCATORS.profileInformation, { exact: true })).toBeVisible();

        // Step 3: Get actual data from the table
        const table = page.locator(LOCATORS.table);

        const firstName = await table.getByRole('row').filter({ hasText: 'First Name' }).locator('td').nth(1).textContent();
        const middleName = await table.getByRole('row').filter({ hasText: 'Middle Name' }).locator('td').nth(1).textContent();
        const lastName = await table.getByRole('row').filter({ hasText: 'Last Name' }).locator('td').nth(1).textContent();
        const email = await table.getByRole('row').filter({ hasText: 'Email Address' }).locator('td').nth(1).textContent();
        const role = await table.getByRole('row').filter({ hasText: 'Role' }).locator('td').nth(1).textContent();

       // Step 4: Compare actual data with expected data
       expect(firstName).toBe(TEST_DATA.firstName);
       expect(middleName).toBe(TEST_DATA.middleName);
       expect(lastName).toBe(TEST_DATA.lastName);
       expect(email).toBe(TEST_DATA.email);
       expect(role).toBe(TEST_DATA.role);

      // Step 5: Print profile data only if all assertions pass
      console.log('First Name :', firstName);
      console.log('Middle Name:', middleName);
      console.log('Last Name  :', lastName);
      console.log('Email      :', email);
      console.log('Role       :', role);

        // Step 6: Print success message
        console.log('✅ PROFILE INFORMATION VERIFICATION PASSED.\n');

        // Step 7: Close the Profile popup
        await page.getByRole('button', { name: LOCATORS.closeButton }).click();

    } catch (error) {

        // Print failure message
        console.log('❌ PROFILE INFORMATION VERIFICATION FAILED.\n');

        throw error;
    }
}
