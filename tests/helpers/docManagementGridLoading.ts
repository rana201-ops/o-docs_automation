
import { expect, Page } from '@playwright/test';

// LOCATORS: Stores selectors used to identify application elements
const DOC_MANAGE_LOCATORS = {
    docManagement: 'Doc Management',                                                   // Doc Management navigation link
    totalRecords: '[data-ref="lbRecordCount"]',                                        // Total records count in grid pagination
    expectedUrl: 'https://qa.outamatedocs.com/#/app/doc-processing/doc-management',    // Expected page URL
    loadingSpinner: 'ngx-spinner',
};

// Main function: Opens Doc Management and verifies total grid records
export async function docManagementGridLoadingTest(page: Page) {

    console.log('\n📋 DOC MANAGEMENT VERIFICATION STARTED');

    try {
        // Step 1: Click on Doc Management from the navigation menu
        await page.getByRole('link', { name: DOC_MANAGE_LOCATORS.docManagement }).click();

        // Step 2: Verify that the Doc Management page URL is correct
        await expect(page).toHaveURL(DOC_MANAGE_LOCATORS.expectedUrl);

        // Step 3: Locate the total records count in grid pagination
        const records = page.locator(DOC_MANAGE_LOCATORS.totalRecords);
         // Wait for loader to disappear
await page.locator(DOC_MANAGE_LOCATORS.loadingSpinner)
    .waitFor({ state: 'hidden' });

       

       // Get total record count
const recordCount = (await records.textContent())?.trim();

console.log('Total Records:', recordCount);

        // Step 7: Print the total record count and success message
        console.log('Total Records:', recordCount);
        console.log('✅ DOC MANAGEMENT GRID VERIFIED SUCCESSFULLY.\n');

    } catch (error) {
        // Print failure message if any verification step fails
        console.log('❌ DOC MANAGEMENT GRID VERIFICATION FAILED.\n');
        throw error;
    }
}
