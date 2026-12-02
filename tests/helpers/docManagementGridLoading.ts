
import { expect, Page } from '@playwright/test';

// LOCATORS
const DOC_MANAGE_LOCATORS = {
    docManagement: 'Doc Management', // Doc Management click
    totalRecords: '[data-ref="lbRecordCount"]', // Records
    expectedUrl: 'https://qa.outamatedocs.com/#/app/doc-processing/doc-management', // Doc Management URL
    loadingSpinner: 'ngx-spinner', // Loader
};

// Main function
export async function docManagementGridLoadingTest(page: Page) {

    console.log('\n📋 DOC MANAGEMENT VERIFICATION STARTED');

    await page.getByRole('link', { name: DOC_MANAGE_LOCATORS.docManagement }).click();
    await expect(page).toHaveURL(DOC_MANAGE_LOCATORS.expectedUrl);

    await page.locator(DOC_MANAGE_LOCATORS.loadingSpinner)
        .waitFor({ state: 'hidden', timeout: 60000 });

    const records = page.locator(DOC_MANAGE_LOCATORS.totalRecords);
    await records.waitFor({ state: 'visible' });

    // Wait for grid count to load
    await expect(records).not.toHaveText('0', { timeout: 30000 });

    const recordCount = (await records.innerText()).trim();
    const totalRecords = Number(recordCount);

    // Verify grid records
    const gridPassed = Number.isFinite(totalRecords) && totalRecords > 0;

    if (gridPassed) {
        console.log(`✅ DOC MANAGEMENT GRID VERIFICATION PASSED | Total Records: ${totalRecords}`);
    } else {
        console.log('❌ DOC MANAGEMENT GRID VERIFICATION FAILED | No records found.');
    }

    // Assertion
    expect.soft(gridPassed, 'Doc Management verification failed').toBe(true);

    return gridPassed;
}
