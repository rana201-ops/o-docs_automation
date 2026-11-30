
import { Page, expect } from '@playwright/test';
import { verifyVersionHistory } from './versionHistory.js';

// REJECTION LOCATORS
const REJECTION_LOCATORS = {
    templateLibrary: 'a.nav-item[href="#/app/template-management/templates"]',               // Template Library sidebar link
    searchBox: 'Search keyword',                                                             // Search box to find template
    actionMenu: 'intd-grid-actions button:has(span.pi-ellipsis-v)',                          // Template action menu (three dots)
    loader: 'ngx-spinner',                                                                   // Loading spinner
    submitButton: 'Submit For Approval',                                                     // Submit template for approval button
    reviewApproval: 'a.nav-item[href="#/app/template-management/template-approval"]',        // Review & Approval sidebar link
    reviewOption: 'li.p-menu-item[aria-label="Review"]',                                     // Review option from action menu
    rejectButton: 'Reject',                                                                  // Reject button
    rejectionReason: 'textarea[formcontrolname="reason"]',                                   // Rejection reason text area
    submitRejection: 'Submit Rejection',                                                       // Submit rejection button
    reviewApprovalUrl: 'https://qa.outamatedocs.com/#/app/template-management/template-approval',  // Review & Approval page URL
    reviewApprovalHeading: 'div.text-lg.font-semibold.text-color',                                 // Review & Approval page heading
    templateRow: '.ag-row[role="row"]',                                                            // Template row in grid
    myRejections: 'a.nav-item[href="#/app/template-management/my-rejections"]',                    // My Rejections sidebar link
    myRejectionsUrl: /my-rejections/,                                                              // My Rejections page URL
    myRejectionsHeading: 'My Rejections',                                                          // My Rejections page heading
    resolveRejectionUrl: /template-rejection/,                                                     // Resolve Rejection page URL
    resolveRejectionHeading: 'Resolve Rejection',                                                  // Resolve Rejection page heading
    updateDraftButton: 'p-button[label="Update Draft"] button',                                    // Update Draft button
    fileInput: 'intd-file-upload input[type="file"]',                                              // File upload input
    resubmitButton: 'p-button[label="Submit For Approval"] button',                                // Resubmit For Approval button
};``
// REJECTION TEST
export async function rejectionTest(
    page: Page,
    templateName: string
) {
    console.log('\n🚫 REJECTION FLOW STARTED');

    const updatedFileName =
        'Home_Loan_Statement_Updated_For_Rejection.docx';

    const updatedFileSize = '25.85 KB';

    const reasonText =
        'Please correct the document details and upload the updated template.';

    // Step 1: Open Template Library
    await page.locator(REJECTION_LOCATORS.templateLibrary).click();

    await expect(page).toHaveURL(/template-management\/templates/);
    await expect(page.locator(REJECTION_LOCATORS.loader))
        .toBeHidden({ timeout: 30000 });

    // Step 2: Search Template
    const searchBox = page.getByPlaceholder(REJECTION_LOCATORS.searchBox);
    await searchBox.fill(templateName);

    let templateRow = page.locator('.ag-row[role="row"]')
        .filter({ hasText: templateName }).first();

    await expect(templateRow).toBeVisible({ timeout: 30000 });

    // Step 3: Open Edit
    await templateRow.hover();

    await page.locator(REJECTION_LOCATORS.actionMenu).first().click();

    await page.getByRole('menuitem', {
        name: 'Edit',
        exact: true
    }).click();

    // Step 4: Upload Updated Document
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('fixtures/' + updatedFileName);

    console.log(`✅ New Document Uploaded: ${updatedFileName}`);

    // Step 5: Submit For Approval
    const submitApproval = page.getByRole('button', {
        name: REJECTION_LOCATORS.submitButton,
        exact: true
    });

    await expect(submitApproval).toBeEnabled();
    await submitApproval.click();

    console.log('✅ Template Submitted For Approval.');

    // Step 6: Open Version History
    await expect(page.locator(REJECTION_LOCATORS.loader))
        .toBeHidden({ timeout: 30000 });

    templateRow = page.locator('.ag-row[role="row"]')
        .filter({ hasText: templateName }).first();

    await expect(templateRow).toBeVisible({ timeout: 30000 });
    await templateRow.hover();

    await page.locator(REJECTION_LOCATORS.actionMenu).first().click();

    await page.getByRole('menuitem', {
        name: 'Version History',
        exact: true
    }).click();

    // Verify Uploaded Document
    await verifyVersionHistory(
        page,
        false,
        updatedFileName,
        updatedFileSize
    );

    // Step 7: Verify Review & Approval Page
    await page.locator(REJECTION_LOCATORS.reviewApproval).click();
const approvalHeading = page.locator(REJECTION_LOCATORS.reviewApprovalHeading);

const pageOpened =
    page.url() === REJECTION_LOCATORS.reviewApprovalUrl &&
    await approvalHeading.innerText() === 'Template Approval';

if (pageOpened) {
    console.log('✅ Review & Approval Page Verified.');
} else {
    console.log('❌ Review & Approval Page Verification Failed.');
}

expect(pageOpened).toBe(true);

   
// Step 8: Search Template
await searchBox.fill(templateName);

await expect(page.locator(REJECTION_LOCATORS.loader))
    .toBeHidden({ timeout: 60000 });

templateRow = page.locator(REJECTION_LOCATORS.templateRow)
    .filter({ hasText: templateName }).first();

await expect(templateRow).toBeVisible({ timeout: 30000 });

console.log(`✅ Template Found: ${templateName}`);

// Step 9: Open Review
await templateRow.hover();

const actionMenu = page.locator(
    REJECTION_LOCATORS.actionMenu
).first();

await expect(actionMenu).toBeVisible({ timeout: 15000 });
await actionMenu.click();

await page.locator(REJECTION_LOCATORS.reviewOption).click();
    // Step 10: Click Reject
    const rejectButton = page.getByRole('button', {
        name: REJECTION_LOCATORS.rejectButton,
        exact: true
    });

    await expect(rejectButton).toBeVisible();
    await rejectButton.click();

    // Step 11: Verify Empty Rejection Validation
    const submitRejection = page.getByRole('button', {
        name: REJECTION_LOCATORS.submitRejection,
        exact: true
    });

    await expect(submitRejection).toBeVisible();
    await submitRejection.click();

    const validationToast = page.locator(
        'p-toast .p-toast-message-error'
    );

    await expect(validationToast).toBeVisible();
    await expect(validationToast).toContainText(
        'Provide a reason and select a team.'
    );

    console.log('✅ Empty Rejection Form Validation Verified.');

    // Step 12: Enter Rejection Reason
const rejectionReason = page.locator(REJECTION_LOCATORS.rejectionReason);
await expect(rejectionReason).toBeVisible();
await rejectionReason.fill(reasonText);

console.log(`✅ Rejection Reason Entered: ${reasonText}`);

    // Step 13: Select Send Back To Editor
    // Team dropdown locator and Editor option selection pending.

    // Step 14: Submit Rejection
    await expect(submitRejection).toBeEnabled();
    await submitRejection.click();


// Step 15: Verify Template Removed From Approval Grid
await searchBox.fill(templateName);

const count = await page.locator(REJECTION_LOCATORS.templateRow)
    .filter({ hasText: templateName }).count();

if (count === 0) {
    console.log('✅ Verified: Rejected template is not available in Review & Approval grid.');
    console.log('✅ Template rejected successfully.');
} else {
    console.log('❌ Verification Failed: Rejected template is still available in Review & Approval grid.');
}

expect(count).toBe(0);

//.......................MY REJECTION....................//
// Step 16: My Rejections
console.log('\n📋 MY REJECTIONS MODULE');

await page.locator(REJECTION_LOCATORS.myRejections).click();

await expect(page).toHaveURL(REJECTION_LOCATORS.myRejectionsUrl);
await expect(page.locator(REJECTION_LOCATORS.loader)).toBeHidden({ timeout: 30000 });

const Heading = page.locator(REJECTION_LOCATORS.reviewApprovalHeading);

if (await Heading.innerText() === REJECTION_LOCATORS.myRejectionsHeading) {
    console.log('✅ My Rejections Page Verified.');
} else {
    console.log('❌ My Rejections Page Verification Failed.');
}
await expect(Heading).toHaveText(REJECTION_LOCATORS.myRejectionsHeading);

// Step 17: Search Template
await searchBox.fill(templateName);

await expect(page.locator(REJECTION_LOCATORS.loader))
    .toBeHidden({ timeout: 60000 });

templateRow = page.locator(REJECTION_LOCATORS.templateRow)
    .filter({ hasText: templateName }).first();

if (await templateRow.isVisible()) {

    console.log(`✅ Template Found In My Rejections: ${templateName}`);

    // Step 18: Action Menu → Review
    await templateRow.hover();
    await page.locator(REJECTION_LOCATORS.actionMenu).first().click();
    await page.locator(REJECTION_LOCATORS.reviewOption).click();

    console.log('✅ Clicked Review.');

} else {
    console.log(`❌ Template Not Found In My Rejections: ${templateName}`);
}

// Step 19: Verify Review Page From My Rejections
console.log('\n📋 MY REJECTIONS - REVIEW PAGE VERIFICATION');

await expect(page.locator(REJECTION_LOCATORS.loader))
    .toBeHidden({ timeout: 60000 });

const resolveHeading = page.locator(REJECTION_LOCATORS.reviewApprovalHeading);

if (
    page.url().includes('/template-rejection/') &&
    await resolveHeading.innerText() === REJECTION_LOCATORS.resolveRejectionHeading
) {
    console.log('✅ My Rejections Review Page Opened Successfully.');
} else {
    console.log('❌ My Rejections Review Page Failed to Open.');
}

await expect(page).toHaveURL(REJECTION_LOCATORS.resolveRejectionUrl);
await expect(resolveHeading).toHaveText(REJECTION_LOCATORS.resolveRejectionHeading);
// Step 20: Update Draft - Upload Resubmitted Version
console.log('\n📄 RESUBMIT UPDATED DRAFT');

await page.locator(REJECTION_LOCATORS.updateDraftButton).click();

const resubmittedFile = 'Home_Loan_Statement_Resubmitted_Version.docx';

await page.locator(REJECTION_LOCATORS.fileInput)
    .setInputFiles('fixtures/' + resubmittedFile);

console.log(`✅ Updated File Uploaded: ${resubmittedFile}`);

// Step 21: Submit For Approval
const resubmitButton = page.locator(REJECTION_LOCATORS.resubmitButton);

await expect(resubmitButton).toBeEnabled();
await resubmitButton.click();

await expect(page.locator(REJECTION_LOCATORS.loader))
    .toBeHidden({ timeout: 60000 });

console.log('✅ Updated Draft Submitted For Approval Successfully.');

// Step 22: Verify Template In Review & Approval
console.log('\n📋 REVIEW & APPROVAL - TEMPLATE VERIFICATION');

await page.locator(REJECTION_LOCATORS.reviewApproval).click();

await expect(page.locator(REJECTION_LOCATORS.loader))
    .toBeHidden({ timeout: 60000 });

console.log('✅ Review & Approval Page Opened Successfully.');

await searchBox.fill(templateName);

await expect(page.locator(REJECTION_LOCATORS.loader))
    .toBeHidden({ timeout: 60000 });

templateRow = page.locator(REJECTION_LOCATORS.templateRow)
    .filter({ hasText: templateName }).first();

await expect(templateRow).toBeVisible({ timeout: 30000 });

console.log(`✅ Resubmitted Template Found In Review & Approval: ${templateName}`);
console.log('✅ Template Successfully Sent Back For Review.');
}
