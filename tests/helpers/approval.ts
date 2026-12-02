
import { Page, expect } from '@playwright/test';

// APPROVAL LOCATORS
const APPROVAL_LOCATORS = {
    reviewApproval: 'a.nav-item[href="#/app/template-management/template-approval"]',
    templateLibrary: 'a.nav-item[href="#/app/template-management/templates"]',
    searchBox: 'Search keyword',
    actionMenu: 'intd-grid-actions button:has(span.pi-ellipsis-v)',
    reviewOption: 'li.p-menu-item[aria-label="Review"]',
    approveButton: 'Approve',
    confirmApprovalButton: 'Confirm Approval',
    loader: 'ngx-spinner',
    templateRow: '.ag-row[role="row"]',
    activeVersion: '[col-id="version"]'
};

// COMMON APPROVAL FUNCTION
export async function approveTemplate(
    page: Page,
    templateName: string,
    expectedVersion: '1' | '2'
): Promise<void> {

    console.log(`\n📋 VERSION ${expectedVersion} APPROVAL FLOW`);

    // Step 1: Open Review & Approval
    if (!page.url().includes('/template-approval')) {
        await page.locator(APPROVAL_LOCATORS.reviewApproval).click();
    }

    await expect(page).toHaveURL(/template-approval/);
    await expect(page.locator(APPROVAL_LOCATORS.loader)).toBeHidden({ timeout: 60000 });

    const approvalSearchBox = page.getByPlaceholder(APPROVAL_LOCATORS.searchBox);

    // Function to Complete Each Approval Stage
    async function approveStage(stageName: string) {

        // Search Template
        await approvalSearchBox.fill(templateName);
        const reviewTemplateRow = page.locator(APPROVAL_LOCATORS.templateRow).filter({ hasText: templateName });
        await expect(reviewTemplateRow).toHaveCount(1, {timeout: 30000});

        await expect(reviewTemplateRow).toBeVisible();

        // Action Menu → Review
        await reviewTemplateRow.hover();

        const actionMenu = page.locator(APPROVAL_LOCATORS.actionMenu).first();

        await expect(actionMenu).toBeVisible({ timeout: 15000 });
        await actionMenu.click();

        await page.locator(APPROVAL_LOCATORS.reviewOption).click();

        // Verify Review Screen
        await expect(page).toHaveURL(/template-review/, {timeout: 60000});

        await expect(page.locator(APPROVAL_LOCATORS.loader)).toBeHidden({ timeout: 60000 });

        // Approve Template
        await page.getByRole('button', {name: APPROVAL_LOCATORS.approveButton,exact: true}).click();

        // Confirm Approval
        await page.getByRole('button', {name: APPROVAL_LOCATORS.confirmApprovalButton,exact: true}).click();

        // Wait for Approval Completion
        await expect(page).toHaveURL(/template-review/);

        await expect(page.locator(APPROVAL_LOCATORS.loader))
            .toBeHidden({ timeout: 60000 });

        console.log(`✅ ${stageName} Approval Completed Successfully.`);
    }

    // Step 2: Business Approval
    await approveStage('Business');

    // Step 3: Legal Approval
    await approveStage('Legal');

    // Step 4: Compliance Approval
    await approveStage('Compliance');

    // Step 5: Open Template Library
    await page.locator(APPROVAL_LOCATORS.templateLibrary).click();

    await expect(page).toHaveURL(/template-management\/templates/);

    await expect(page.locator(APPROVAL_LOCATORS.loader))
        .toBeHidden({ timeout: 60000 });

    // Step 6: Search Approved Template
    const librarySearchBox = page.getByPlaceholder(APPROVAL_LOCATORS.searchBox);

    await librarySearchBox.fill(templateName);

    const activeTemplateRow = page.locator(
    APPROVAL_LOCATORS.templateRow
    ).filter({ hasText: templateName });

    await expect(activeTemplateRow).toHaveCount(1, {
        timeout: 30000
    });
// Step 7: Verify Approved Version

const activeVersionCell = activeTemplateRow.locator(
    APPROVAL_LOCATORS.activeVersion
);

const actualVersion = (await activeVersionCell.innerText()).trim();

if (expectedVersion === '1') {

    if (actualVersion === '1') {
        console.log(`✅ Template Approved: ${templateName} | Version: 1`);
    } else {
        console.log(`❌ Approval Verification Failed: ${templateName} | Expected: 1 | Actual: ${actualVersion}`);
    }

    // Version 1 Assertion
    expect(actualVersion).toBe('1');

} else {

    console.log(`✅ Template Approved: ${templateName} | Version: 2`);
    console.log('ℹ️ Version 2 Publishing Pending.');

}
}
