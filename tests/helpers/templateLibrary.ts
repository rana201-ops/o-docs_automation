//template library-template-add,edit,status change,delete 
import { expect, Page } from '@playwright/test';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { statSync } from 'fs';
import { faker } from '@faker-js/faker';
import { verifyVersionHistory } from './versionHistory.js';
import { verifyChangeLogs } from './changeLogs.js';
import { approveTemplate } from './approval.js';
//import { generateDocumentGridLoadingTest } from './generateDocumentGridLoading.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// LOCATORS: Used to identify application elements
const Add_Template = {

    // ==================== TEMPLATE LIBRARY ====================
    templateLibrary: 'a.nav-item[href="#/app/template-management/templates"]',                    // Template Library link
    searchBox: 'Search keyword',                                                                  // Template Library search
    actionMenu: 'intd-grid-actions button:has(span.pi-ellipsis-v)',                              // Action Menu
    loader: 'ngx-spinner',                                                                       // Loading spinner

    // ==================== ADD TEMPLATE ====================
    addButton: 'Add Template',                                                                 // Add Template button
    templateName: '#name',                                                                     // Template Name field
    department: '#departmentId',                                                               // Department dropdown
    documentType: '#documentTypeId',                                                           // Document Type dropdown
    subDocumentType: '#subDocumentTypeId',                                                     // Sub Document Type dropdown
    state: '#stateId',                                                                         // State dropdown
    county: '#countyId',                                                                       // County dropdown
    description: 'textarea[formcontrolname="description"]',                                    // Description field
    fileUpload: 'input[type="file"]',                                                         // Word Template upload
    submitButton: 'Submit For Approval',                                                      // Add Template submit button

    // ==================== EDIT TEMPLATE ====================
    editOption: 'Edit',                                                                      // Edit option
    clearButton: 'Clear',                                                                    // Clear button on Template Setup
    editSubmitButton: 'Submit',                                                              // Edit Template submit button
    toastCloseButton: 'p-toast .p-toast-close-button',                                       // Information popup close icon

    // ==================== COMMON DROPDOWN ====================
    dropdownOption: 'li.p-select-option',                                                   // Dropdown option locator

    // ==================== REVIEW & APPROVAL ====================
    reviewApproval: 'a.nav-item[href="#/app/template-management/template-approval"]',      // Review & Approval link
    reviewOption: 'li.p-menu-item[aria-label="Review"]',                                   // Review option
    approveButton: 'Approve',                                                              // Approve button
    confirmApprovalButton: 'Confirm Approval',                                            // Confirmation button for template approval

    // ==================== STATUS CHANGE ====================
    setAsActiveOption: 'li#toggleStatus',                                                // Set as Active option
    setAsInactiveOption: 'li#toggleStatus',                                              // Set as Inactive option

    // ==================== REMOVE TEMPLATE ====================
    removeOption: 'li[aria-label="Remove"]',                                            // Remove template option
    confirmDeleteButton: '.p-confirmdialog-accept-button',                              // Confirm deletion button
};

// VIEW TEMPLATE LOCATORS
const View_Template = {
    viewOption: 'View',                       // View option in Action Menu
    viewerHeading: 'Document Viewer',         // Document Viewer heading
    templateName: '.p-chip-label'             // Template name displayed at top
};

// CHANGE LOGS LOCATORS
const CHANGE_LOGS_LOCATORS = {
    changeLogsOption: 'Change Logs',                      // Change Logs option-action menu
    changeLogsPage: 'intd-template-change-logs',          // Change Logs page container
    gridRows: '.ag-row[role="row"]',                      // Rows displayed in Change Logs grid
    fieldName: '[role="gridcell"][col-id="change"]',       // Field name column
    description: '[role="gridcell"][col-id="description"]' // Description column containing field values
};

// TEMPLATE GRID LOCATORS
const GRID_LOCATORS = {
    templateCode: '[col-id="productCode"]',                    // Template Code 
    templateName: '[col-id="name"]',                           // Template Name 
    department: '[col-id="department"]',                       // Department 
    documentType: '[col-id="documentType"]',                   // Document Type 
    subDocumentType: '[col-id="subDocumentType"]',             // Sub Document Type 
    state: '[col-id="state"]',                                 // State 
    activeVersion: '[col-id="version"]',                       // Active Version 
    description: '[col-id="description"]',                     // Description 
    status: '[col-id="status"]'                                // Status 
};
// TEST_DATA: Data used during template creation
const TEMPLATE_DATA = {
    templateName: `QA_Automation_Template_${faker.string.alphanumeric(6).toUpperCase()}`,
    department: 'testD',
    documentType: 'Testdts',
    subDocumentType: 'testdts2',
    state1: 'Alaska',
    county: 'ALEUTIANS EAST BOROUGH',
    description: 'Initial template description for automation testing',
    wordTemplate: 'Home_Loan_Statement_Professional_Borrower_Details.docx'
};

const filePath = path.join(__dirname, '../../fixtures', TEMPLATE_DATA.wordTemplate);
const expectedFileName = TEMPLATE_DATA.wordTemplate;
const expectedFileSize = `${(statSync(filePath).size / 1024).toFixed(2)} KB`;

const TEMPLATE_EDIT_DATA = {
    templateName: `QA_Updated_Template_${faker.string.alphanumeric(5).toUpperCase()}`,
    department: 'TESTD1',
    documentType: 'tstd12', // Match the actual dropdown value
    subDocumentType: 'testd13',
    state: 'Alabama',
    county: 'AUTAUGA',
    description: 'Updated template description through Playwright automation'
};

// Main function: Creates a template and verifies navigation
export async function templateLibraryTest(page: Page): Promise<{
    templateCode: string;
    templateName: string;
}> {
    console.log('\n📚 TEMPLATE LIBRARY');

    let approvedTemplateCode = '';

   // Add Template

// Step 1: Open Template Library
await page.locator(Add_Template.templateLibrary).click();
await expect(page).toHaveURL('https://qa.outamatedocs.com/#/app/template-management/templates');

// Step 2: Wait for Grid Loading
await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

// Step 3: Click Add Template
const addButton = page.getByRole('button', { name: Add_Template.addButton, exact: true });
await expect(addButton).toBeEnabled();
await addButton.click();

// Step 4: Verify Empty Form Validation
await page.getByRole('button', { name: 'Save', exact: true }).click();

const validationMessage = page.locator('.p-toast-detail');
const expectedMessage = 'Please correct the highlighted fields and try again.';

await expect.soft(validationMessage).toBeVisible({ timeout: 15000 });

const actualMessage = await validationMessage.isVisible()
    ? (await validationMessage.innerText()).trim()
    : 'Message not displayed';

if (actualMessage === expectedMessage) {
    console.log('✅ Empty form validation message displayed successfully.');
} else {
    console.log('❌ Empty Form Validation Failed.');
    console.log('Expected:', expectedMessage);
    console.log('Actual:', actualMessage);
}

expect.soft(actualMessage).toBe(expectedMessage);

// Step 5: Enter Template Name
await page.locator(Add_Template.templateName).fill(TEMPLATE_DATA.templateName);
await expect.soft(page.locator(Add_Template.templateName)).toHaveValue(TEMPLATE_DATA.templateName);

// Step 6: Select Department
await page.locator(Add_Template.department).click();
await page.getByRole('option', { name: TEMPLATE_DATA.department, exact: true }).click();

// Step 7: Select Document Type
await page.locator(Add_Template.documentType).click();
await page.getByRole('option', { name: TEMPLATE_DATA.documentType, exact: true }).click();

// Step 8: Select Sub Document Type
await page.locator(Add_Template.subDocumentType).click();
await page.getByText(TEMPLATE_DATA.subDocumentType, { exact: true }).click();

// Step 9: Select State
await page.locator(Add_Template.state).click();
await page.getByRole('option', { name: TEMPLATE_DATA.state1, exact: true }).click();

// Step 10: Select County
await page.locator(Add_Template.county).click();
await page.getByRole('option', { name: TEMPLATE_DATA.county, exact: true }).click();

// Step 11: Enter Description
await page.locator(Add_Template.description).fill(TEMPLATE_DATA.description);
await expect.soft(page.locator(Add_Template.description)).toHaveValue(TEMPLATE_DATA.description);

// Step 12: Upload Word Template
const templatePath = path.resolve(__dirname, '../../fixtures', TEMPLATE_DATA.wordTemplate);

await page.locator(Add_Template.fileUpload).setInputFiles(templatePath);
await expect.soft(page.locator(Add_Template.fileUpload)).toHaveJSProperty('files.length', 1);

// Step 13: Submit Template For Approval
await page.getByRole('button', { name: Add_Template.submitButton, exact: true }).click();

// Step 14: Wait for Submission and Navigation
await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 120000 });
await expect(page).toHaveURL('https://qa.outamatedocs.com/#/app/template-management/templates', { timeout: 120000 });

// Step 15: Search Created Template
const searchBox = page.getByPlaceholder(Add_Template.searchBox);
await expect(searchBox).toBeVisible();
await searchBox.fill(TEMPLATE_DATA.templateName);

// Step 16: Verify Template in Grid
const templateRow = page.getByRole('row').filter({
    has: page.locator(GRID_LOCATORS.templateName)
        .getByText(TEMPLATE_DATA.templateName, { exact: true })
});

await expect(templateRow).toHaveCount(1, { timeout: 30000 });

// Verify Grid Values
const actualName = (await templateRow.locator(GRID_LOCATORS.templateName).innerText()).trim();
const actualDepartment = (await templateRow.locator(GRID_LOCATORS.department).innerText()).trim();
const actualDocumentType = (await templateRow.locator(GRID_LOCATORS.documentType).innerText()).trim();
const actualSubDocumentType = (await templateRow.locator(GRID_LOCATORS.subDocumentType).innerText()).trim();
const actualState = (await templateRow.locator(GRID_LOCATORS.state).innerText()).trim();
const actualVersion = (await templateRow.locator(GRID_LOCATORS.activeVersion).innerText()).trim();

const gridPassed =
    actualName === TEMPLATE_DATA.templateName &&
    actualDepartment === TEMPLATE_DATA.department &&
    actualDocumentType === TEMPLATE_DATA.documentType &&
    actualSubDocumentType === TEMPLATE_DATA.subDocumentType &&
    actualState === 'AK' &&
    actualVersion === 'Draft';

if (gridPassed) {
    console.log('✅ TEMPLATE GRID VERIFICATION PASSED.');
} else {
    console.log('❌ TEMPLATE GRID VERIFICATION FAILED.');
    console.log('Template Name | Expected:', TEMPLATE_DATA.templateName, '| Actual:', actualName);
    console.log('Department | Expected:', TEMPLATE_DATA.department, '| Actual:', actualDepartment);
    console.log('Document Type | Expected:', TEMPLATE_DATA.documentType, '| Actual:', actualDocumentType);
    console.log('Sub Document Type | Expected:', TEMPLATE_DATA.subDocumentType, '| Actual:', actualSubDocumentType);
    console.log('State | Expected: AK | Actual:', actualState);
    console.log('Active Version | Expected: Draft | Actual:', actualVersion);
}

expect.soft(gridPassed).toBe(true);

// Get Template Code
const templateCode = (await templateRow.locator(GRID_LOCATORS.templateCode).textContent())?.trim();

// Print Template Details
console.log('\n📋 CREATED TEMPLATE - GRID DETAILS');
console.log('Template Code     :', templateCode);
console.log('Template Name     :', actualName);
console.log('Department        :', actualDepartment);
console.log('Document Type     :', actualDocumentType);
console.log('Sub Document Type :', actualSubDocumentType);
console.log('State             :', actualState);
console.log('Active Version    :', actualVersion);

//.............VIEW TEMPLATE.................//

// Step: Open Action Menu and Click View
await page.locator(Add_Template.actionMenu).click();

const [viewPage] = await Promise.all([
    page.context().waitForEvent('page'),
    page.getByRole('menuitem', {name: View_Template.viewOption,exact: true}).click()]);

// Step: Wait for Document Viewer
await viewPage.waitForLoadState('domcontentloaded');

await expect(
    viewPage.getByText(View_Template.viewerHeading, { exact: true })
).toBeAttached();

// Step: Verify Template Name
const viewTemplateName = (
    await viewPage.locator(View_Template.templateName).innerText()).trim();

if (viewTemplateName === TEMPLATE_DATA.templateName) {
    console.log('\n📋 VIEW TEMPLATE VERIFICATION');
    console.log('Template Name:', viewTemplateName);
    console.log('✅ VIEW TEMPLATE VERIFICATION PASSED.');
} else {
    console.log('❌ VIEW TEMPLATE VERIFICATION FAILED.');
    console.log('Expected:', TEMPLATE_DATA.templateName);
    console.log('Received:', viewTemplateName);
    throw new Error('View Template verification failed.');
}

// Step: Close Second Tab and Return to Template Library
await viewPage.close();
await expect(page).toHaveURL(/template-management\/templates/);

//..............version history.........................//
await page.locator(Add_Template.actionMenu).click();
await page.getByRole('menuitem', { name: 'Version History', exact: true }).click();
await verifyVersionHistory(page, false, expectedFileName, expectedFileSize);

// //..................CHANGE LOGS ....................//
const addExpectedFields = [
    'Template Code',
    'Template Name',
    'Department',
    'Document Type',
    'Sub Document Type',
    'State',
    'Active Version',
    'Description',
    'Status'
];


await verifyChangeLogs(
    page,
    'Add',
    TEMPLATE_DATA.templateName,
    addExpectedFields,
    {
        'Template Code': templateCode!,
        'Template Name': TEMPLATE_DATA.templateName,
        'Department': TEMPLATE_DATA.department,
        'Document Type': TEMPLATE_DATA.documentType,
        'Sub Document Type': TEMPLATE_DATA.subDocumentType,
        'State': TEMPLATE_DATA.state1,
        'Active Version': 'Draft',
        'Description': TEMPLATE_DATA.description,
        'Status': 'Inactive'
    }
);

// ==================== EDIT TEMPLATE ====================

try {
    
// Step 17: Search and Locate Created Template
const searchBox = page.getByPlaceholder(Add_Template.searchBox);

await expect(searchBox).toBeVisible();
await searchBox.fill(TEMPLATE_DATA.templateName);

const templateRow = page.getByRole('row').filter({ has: page.locator(GRID_LOCATORS.templateName).getByText(
        TEMPLATE_DATA.templateName,
        { exact: true }
    )
});

await expect(templateRow).toHaveCount(1, { timeout: 30000 });``

 // Step 18: Verify and Open Action Menu
    await expect(templateRow).toBeVisible({ timeout: 30000 });

    // Hover over the created template row
    await templateRow.hover();

    // Locate Action Menu
    const actionMenu = page.locator(Add_Template.actionMenu).first();
    await actionMenu.click();

    // Step 19: Click Edit
    await page.getByText(Add_Template.editOption, { exact: true }).click();

    // Step 20: Verify Edit Screen
    await expect(page).toHaveURL(/template-form/);
    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

    // Step 21: Clear Existing Template Details
    await page.getByRole('button', {name: Add_Template.clearButton,exact: true}).click();

    // Step 22: Close Information Popup
    const toastCloseButton = page.locator(Add_Template.toastCloseButton);
    await expect(toastCloseButton).toBeVisible({ timeout: 10000 });
    await toastCloseButton.click();

    // Step 23: Update Template Name
    await page.locator(Add_Template.templateName).fill(TEMPLATE_EDIT_DATA.templateName);
    await expect(page.locator(Add_Template.templateName)).toHaveValue(TEMPLATE_EDIT_DATA.templateName);

    // Step 24: Select Department
    await page.locator(Add_Template.department).click();
    const departmentOption = page.locator('#departmentId_list').getByRole('option', {name: TEMPLATE_EDIT_DATA.department, exact: true});
    await departmentOption.click();

    // Step 25: Select Document Type
    await page.locator(Add_Template.documentType).click();
    await page.getByRole('option', {name: TEMPLATE_EDIT_DATA.documentType, exact: true}).click();

    // Step 26: Select Sub Document Type
    await page.locator(Add_Template.subDocumentType).click();
    const subDocumentTypeOption = page.getByText( TEMPLATE_EDIT_DATA.subDocumentType, { exact: true });
    await subDocumentTypeOption.click();

    // Step 27: Select State
    await page.locator(Add_Template.state).click();
    await page.getByRole('option', { name: TEMPLATE_EDIT_DATA.state,exact: true }).click();

    // Step 28: Select County
    await page.locator(Add_Template.county).click();
    await page.getByRole('option', {name: TEMPLATE_EDIT_DATA.county,exact: true}).click();

    // Step 29: Update Description
    await page.locator(Add_Template.description).fill(TEMPLATE_EDIT_DATA.description);
    await expect(page.locator(Add_Template.description)) .toHaveValue(TEMPLATE_EDIT_DATA.description);

    // Step 30: Submit Updated Template
    await page.getByRole('button', {name: Add_Template.editSubmitButton, exact: true}).click();

    // Step 31: Wait for Template Library
  await page.waitForURL('**/template-management/templates', {timeout: 60000});
    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

    // Step 32: Search Updated Template
    await searchBox.fill(TEMPLATE_EDIT_DATA.templateName);

    // Step 33: Verify Updated Template in Grid
    const updatedTemplateRow = page.getByRole('row').filter({
        has: page.locator(GRID_LOCATORS.templateName).getByText(
            TEMPLATE_EDIT_DATA.templateName,
            { exact: true }
        )
    });

    await expect(updatedTemplateRow).toHaveCount(1, { timeout: 30000 });

    // Verify Updated Grid Values
    await expect(updatedTemplateRow.locator(GRID_LOCATORS.templateName)).toHaveText(TEMPLATE_EDIT_DATA.templateName);
    await expect(updatedTemplateRow.locator(GRID_LOCATORS.department)).toHaveText(TEMPLATE_EDIT_DATA.department);
    await expect(updatedTemplateRow.locator(GRID_LOCATORS.documentType)).toHaveText(TEMPLATE_EDIT_DATA.documentType);
    await expect(updatedTemplateRow.locator(GRID_LOCATORS.subDocumentType)).toHaveText(TEMPLATE_EDIT_DATA.subDocumentType);
    await expect(updatedTemplateRow.locator(GRID_LOCATORS.state)).toHaveText('AL');
    await expect(updatedTemplateRow.locator(GRID_LOCATORS.activeVersion)).toHaveText('Draft');

    // Get Template Code and Description for Logging
    const updatedTemplateCode = (
        await updatedTemplateRow.locator(GRID_LOCATORS.templateCode).textContent()
    )?.trim();

    const updatedDescription = (
        await updatedTemplateRow.locator(GRID_LOCATORS.description).textContent()
    )?.trim();

    // Print Updated Grid Details
    console.log('\n✏️  UPDATED TEMPLATE - GRID VERIFICATION');
    console.log('Template Code     :', updatedTemplateCode);
    console.log('Template Name     :', TEMPLATE_EDIT_DATA.templateName);
    console.log('Department        :', TEMPLATE_EDIT_DATA.department);
    console.log('Document Type     :', TEMPLATE_EDIT_DATA.documentType);
    console.log('Sub Document Type :', TEMPLATE_EDIT_DATA.subDocumentType);
    console.log('State             : AL');
    console.log('Active Version    : Draft');
    console.log('Description       :', updatedDescription);

    console.log('✅ Template updated and all grid values verified.\n');

} catch (error) {
    console.error('❌ FAIL: Edit Template failed.');
    console.error(error);
    throw error;
}
//after template edit -change logs 
const editExpectedFields = [
    'Template Name',
    'Department',
    'Document Type',
    'Sub Document Type',
    'State',
    'Description'
];

await verifyChangeLogs(
    page,
    'Edit',
    TEMPLATE_EDIT_DATA.templateName,
    editExpectedFields,
    {
        'Template Name': TEMPLATE_EDIT_DATA.templateName,
        'Department': TEMPLATE_EDIT_DATA.department,
        'Document Type': TEMPLATE_EDIT_DATA.documentType,
        'Sub Document Type': TEMPLATE_EDIT_DATA.subDocumentType,
        'State': TEMPLATE_EDIT_DATA.state,
        'Description': TEMPLATE_EDIT_DATA.description
    }
);

// // ==================== REVIEW & APPROVAL ====================
 
//  console.log(`\n📋Approval flow`);

// try {
//     // Step 34: Open Review & Approval
//     await page.locator(Add_Template.reviewApproval).click();
//     await expect(page).toHaveURL( 'https://qa.outamatedocs.com/#/app/template-management/template-approval');
//     await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

//     const approvalSearchBox = page.getByPlaceholder(Add_Template.searchBox);

// // Function to Complete Each Approval Stage
// async function approveTemplateStage(stageName: string) {

//     // Search Updated Template
//     await approvalSearchBox.fill(TEMPLATE_EDIT_DATA.templateName);

//     // Locate Updated Template Row
//     const reviewTemplateRow = page.getByRole('row').filter({hasText: TEMPLATE_EDIT_DATA.templateName});
//     await expect(reviewTemplateRow).toHaveCount(1, {timeout: 30000});
//     await expect(reviewTemplateRow).toBeVisible();

//     // Hover Over Template Row
//     await reviewTemplateRow.hover();

//     // Locate and Open Action Menu
//     const actionMenu = page.locator(Add_Template.actionMenu).first();
//     await actionMenu.click();

//     // Click Review
//     await page.locator(Add_Template.reviewOption).click();

//     // Verify Review Screen
//     await expect(page).toHaveURL(/template-review/, {timeout: 60000});
//     await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

//     // Approve Template
//     await page.getByRole('button', {name: Add_Template.approveButton,exact: true}).click();

//     // Confirm Approval
//     await page.getByRole('button', {name: Add_Template.confirmApprovalButton,exact: true}).click();

//     // Wait for Approval Completion
//    await expect(page).toHaveURL(/template-review/);

//     await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });
//     console.log(`✅ ${stageName} Approval Completed Successfully.`);
// }

//     // Step 35: Business Approval
//     await approveTemplateStage('Business');

//     // Step 36: Legal Approval
//     await approveTemplateStage('Legal');

//     // Step 37: Compliance Approval
//     await approveTemplateStage('Compliance');

//     // Step 38: Open Template Library
//     await page.locator(Add_Template.templateLibrary).click();
//     await expect(page).toHaveURL('https://qa.outamatedocs.com/#/app/template-management/templates');
//     await expect(page.locator(Add_Template.loader)) .toBeHidden({ timeout: 60000 });

//     // Step 39: Search Approved Template
//     const librarySearchBox = page.getByPlaceholder(Add_Template.searchBox);
//     await librarySearchBox.fill(TEMPLATE_EDIT_DATA.templateName);

//     // Step 40: Verify Approved Template in Grid
//     const activeTemplateRow = page.getByRole('row').filter({hasText: TEMPLATE_EDIT_DATA.templateName});
//     await expect(activeTemplateRow).toHaveCount(1, { timeout: 30000});

//     // Verify Version 1
//     await expect(activeTemplateRow.locator(GRID_LOCATORS.activeVersion)).toHaveText('1');

//     console.log('\n📋 APPROVAL VERIFICATION');
//     console.log('Template Name :', TEMPLATE_EDIT_DATA.templateName);
//     console.log('Business      : Approved');
//     console.log('Legal         : Approved');
//     console.log('Compliance    : Approved');
//     console.log('Version       : 1');

//     console.log('✅ All approval stages completed and Version 1 verified.\n');

// } catch (error) {
//     console.error('❌ FAIL: Template approval flow failed.\n');
//     console.error(error);
//     throw error;
// }
// ==================== VERSION 1 APPROVAL ====================

await approveTemplate(
    page,
    TEMPLATE_EDIT_DATA.templateName,
    '1'
);
//......................VERSION HISTORY AFTER APPROVAL TEMPLATE.........................//
await page.locator(Add_Template.actionMenu).click();
await page.getByRole('menuitem', { name: 'Version History', exact: true }).click();
await verifyVersionHistory(page, true);

// ==================== CHANGE TEMPLATE STATUS ====================

// STEP 41: LOCATE APPROVED TEMPLATE

const activeTemplateRow = page.getByRole('row').filter({
    has: page.locator(GRID_LOCATORS.templateName).getByText(
        TEMPLATE_EDIT_DATA.templateName,
        { exact: true }
    )
});

await expect(activeTemplateRow).toBeVisible({ timeout: 30000 });

approvedTemplateCode = (
    await activeTemplateRow.locator(GRID_LOCATORS.templateCode).innerText()
).trim();

console.log('\n📋 TEMPLATE STATUS VERIFICATION');
console.log(`Template Code: ${approvedTemplateCode}`);
console.log(`Template Name: ${TEMPLATE_EDIT_DATA.templateName}`);

// STEP 42: OPEN ACTION MENU
await activeTemplateRow.hover();
await page.locator(Add_Template.actionMenu).first().click({ timeout: 30000 });

// STEP 43: SET AS ACTIVE
await page.locator(Add_Template.setAsActiveOption).filter({ hasText: 'Set as Active' }).click();
await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

// STEP 44: VERIFY SUCCESS TOAST
const successToast = page.locator('p-toast .p-toast-message').filter({ hasText: 'Template status updated successfully!'});
await expect(successToast).toBeVisible({ timeout: 30000 });
await expect(successToast).toContainText('Template status updated successfully!');
console.log('✅ TEMPLATE STATUS: ACTIVE');
console.log('✅ TEMPLATE STATUS VERIFICATION PASSED.');

//CHANGE LOGS AFTER APPROVAL FLOW  
    const approvalExpectedFields = [
    'Status',
    'Active Version',
    'Latest Uploaded Version'
];

await verifyChangeLogs(
    page,
    'Approval',
    TEMPLATE_EDIT_DATA.templateName,
    approvalExpectedFields,
    {
        'Status': 'Active',
        'Active Version': '1',
        'Latest Uploaded Version': '1'
    }
);
   

// //delete functionality
// // Step 46: Open Action Menu
// await page.locator(LOCATORS.actionMenu).first().click();

// // Step 50: Click Remove
// await page.locator(LOCATORS.removeOption).click();

// // Step 51: Confirm Template Deletion
// await page.getByRole('button', {
//     name: 'Confirm',
//     exact: true
// }).click({ timeout: 15000 });

// // Step 52: Wait for Deletion
// await expect(page.locator(LOCATORS.loader)).toBeHidden({ timeout: 60000 });

// // Step 53: Search Deleted Template
// await page.getByPlaceholder(LOCATORS.searchBox).fill(EDIT_DATA.templateName);

// // Step 54: Verify Template Deleted
// const deletedTemplateRow = page.getByRole('row').filter({
//     hasText: EDIT_DATA.templateName
// });

// await expect(deletedTemplateRow).toBeHidden({ timeout: 30000 });

// console.log('Template deleted and verified successfully!');
// Return Template Details
return {
    templateCode: approvedTemplateCode,
    templateName: TEMPLATE_EDIT_DATA.templateName
};
}
