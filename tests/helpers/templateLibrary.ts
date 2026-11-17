//template library-template-add,edit,status change,delete 

import { expect, Page } from '@playwright/test';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { faker } from '@faker-js/faker';
import { generateDocumentGridLoadingTest } from './generateDocumentGridLoading.js';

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


// GRID LOCATORS
const GRID_LOCATORS = {
    templateCode: '[col-id="productCode"]',
    templateName: '[col-id="name"]',
    department: '[col-id="department"]',
    documentType: '[col-id="documentType"]',
    subDocumentType: '[col-id="subDocumentType"]',
    state: '[col-id="state"]',
    activeVersion: '[col-id="version"]',
    description: '[col-id="description"]',
    status: '[col-id="status"]'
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
export async function templateLibraryTest(page: Page ) {
    console.log('\n📚 TEMPLATE LIBRARY');

    // Add template   
try {
    // Step 1: Open Template Library
    await page.locator(Add_Template.templateLibrary).click();
    await expect(page).toHaveURL( 'https://qa.outamatedocs.com/#/app/template-management/templates');

    // Step 2: Wait for Grid Loading
    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

    // Step 3: Click Add Template
    const addButton = page.getByRole('button', { name: Add_Template.addButton,exact: true});
    await expect(addButton).toBeEnabled();
    await addButton.click();
    
// Step 4: Verify Empty Form Validation

await page.getByRole('button', { name: 'Save',exact: true}).click();
const validationMessage = page.locator('.p-toast-detail');

try {
    await expect(validationMessage).toBeVisible({ timeout: 15000 });

    await expect(validationMessage).toHaveText('Please correct the highlighted fields and try again.' );
    console.log('✅ Empty form validation message displayed successfully.');

} catch (error) {
    console.error('❌ FAIL: Empty form validation message was not displayed or text did not match.');
    throw error;
}


    // Step 5: Enter Template Name
    await page.locator(Add_Template.templateName).fill(TEMPLATE_DATA.templateName);
    await expect(page.locator(Add_Template.templateName)).toHaveValue(TEMPLATE_DATA.templateName);

    // Step 6: Select Department
    await page.locator(Add_Template.department).click();
    await page.getByRole('option', {name: TEMPLATE_DATA.department,exact: true}).click();

    // Step 7: Select Document Type
    await page.locator(Add_Template.documentType).click();
    await page.getByRole('option', {name: TEMPLATE_DATA.documentType, exact: true}).click();

    // Step 8: Select Sub Document Type
    await page.locator(Add_Template.subDocumentType).click();
    await page.getByText(TEMPLATE_DATA.subDocumentType, { exact: true}).click();

    // Step 9: Select State
    await page.locator(Add_Template.state).click();
    await page.getByRole('option', {name: TEMPLATE_DATA.state1,exact: true }).click();

    // Step 10: Select County
    await page.locator(Add_Template.county).click();
    await page.getByRole('option', {name: TEMPLATE_DATA.county,exact: true }).click();

    // Step 11: Enter Description
    await page.locator(Add_Template.description).fill(TEMPLATE_DATA.description);
    await expect(page.locator(Add_Template.description)).toHaveValue(TEMPLATE_DATA.description);

    // Step 12: Upload Word Template
   const templatePath = path.resolve(__dirname,'../../fixtures',TEMPLATE_DATA.wordTemplate);

    await page.locator(Add_Template.fileUpload).setInputFiles(templatePath);
    await expect(page.locator(Add_Template.fileUpload)) .toHaveJSProperty('files.length', 1);

    // Step 13: Submit Template For Approval
    await page.getByRole('button', {name: Add_Template.submitButton,exact: true}).click();

    // Step 14: Wait for Submission and Navigation
    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 120000 });
    await expect(page).toHaveURL('https://qa.outamatedocs.com/#/app/template-management/templates', { timeout: 120000 });

    // Step 15: Search Created Template
    const searchBox = page.getByPlaceholder(Add_Template.searchBox);
    await expect(searchBox).toBeVisible();
    await searchBox.fill(TEMPLATE_DATA.templateName);

    // Step 16: Verify Template in Grid
    const templateRow = page.getByRole('row').filter({
        has: page.locator(GRID_LOCATORS.templateName).getByText(TEMPLATE_DATA.templateName, { exact: true })
    });

    await expect(templateRow).toHaveCount(1, { timeout: 30000 });

    // Verify Grid Values
    await expect(templateRow.locator(GRID_LOCATORS.templateName)) .toHaveText(TEMPLATE_DATA.templateName);
    await expect(templateRow.locator(GRID_LOCATORS.department)).toHaveText(TEMPLATE_DATA.department);
    await expect(templateRow.locator(GRID_LOCATORS.documentType)) .toHaveText(TEMPLATE_DATA.documentType);
    await expect(templateRow.locator(GRID_LOCATORS.subDocumentType)).toHaveText(TEMPLATE_DATA.subDocumentType);
    await expect(templateRow.locator(GRID_LOCATORS.state)) .toHaveText('AK');
    await expect(templateRow.locator(GRID_LOCATORS.activeVersion)) .toHaveText('Draft');

    // Get Template Code for Logging
    const templateCode = (await templateRow.locator( GRID_LOCATORS.templateCode).textContent())?.trim();

    // Print Actual Grid Details
    console.log('\n📋 CREATED TEMPLATE - GRID VERIFICATION');
    console.log('Template Code     :', templateCode);
    console.log('Template Name     :', TEMPLATE_DATA.templateName);
    console.log('Department        :', TEMPLATE_DATA.department);
    console.log('Document Type     :', TEMPLATE_DATA.documentType);
    console.log('Sub Document Type :', TEMPLATE_DATA.subDocumentType);
    console.log('State             : AK');
    console.log('Active Version    : Draft');

    console.log('✅ Template created and all grid values verified.\n');

} catch (error) {
    console.error('❌ FAIL: Template creation or grid verification failed.\n');
    console.error(error);
    throw error;
}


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

await expect(templateRow).toHaveCount(1, { timeout: 30000 });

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
  await page.waitForURL('**/template-management/templates', {
    timeout: 60000
});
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

// ==================== REVIEW & APPROVAL ====================
 
try {
    // Step 34: Open Review & Approval
    await page.locator(Add_Template.reviewApproval).click();
    await expect(page).toHaveURL( 'https://qa.outamatedocs.com/#/app/template-management/template-approval');
    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

    const approvalSearchBox = page.getByPlaceholder(Add_Template.searchBox);

// Function to Complete Each Approval Stage
async function approveTemplateStage(stageName: string) {

    // Search Updated Template
    await approvalSearchBox.fill(TEMPLATE_EDIT_DATA.templateName);

    // Locate Updated Template Row
    const reviewTemplateRow = page.getByRole('row').filter({hasText: TEMPLATE_EDIT_DATA.templateName});
    await expect(reviewTemplateRow).toHaveCount(1, {timeout: 30000});
    await expect(reviewTemplateRow).toBeVisible();

    // Hover Over Template Row
    await reviewTemplateRow.hover();

    // Locate and Open Action Menu
    const actionMenu = page.locator(Add_Template.actionMenu).first();
    await actionMenu.click();

    // Click Review
    await page.locator(Add_Template.reviewOption).click();

    // Verify Review Screen
    await expect(page).toHaveURL(/template-review/, {timeout: 60000});
    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

    // Approve Template
    await page.getByRole('button', {name: Add_Template.approveButton,exact: true}).click();

    // Confirm Approval
    await page.getByRole('button', {name: Add_Template.confirmApprovalButton,exact: true}).click();

    // Wait for Approval Completion
   await expect(page).toHaveURL(/template-review/);

    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });
    console.log(`✅ ${stageName} Approval Completed Successfully.`);
}

    // Step 35: Business Approval
    await approveTemplateStage('Business');

    // Step 36: Legal Approval
    await approveTemplateStage('Legal');

    // Step 37: Compliance Approval
    await approveTemplateStage('Compliance');

    // Step 38: Open Template Library
    await page.locator(Add_Template.templateLibrary).click();
    await expect(page).toHaveURL('https://qa.outamatedocs.com/#/app/template-management/templates');
    await expect(page.locator(Add_Template.loader)) .toBeHidden({ timeout: 60000 });

    // Step 39: Search Approved Template
    const librarySearchBox = page.getByPlaceholder(Add_Template.searchBox);
    await librarySearchBox.fill(TEMPLATE_EDIT_DATA.templateName);

    // Step 40: Verify Approved Template in Grid
    const activeTemplateRow = page.getByRole('row').filter({hasText: TEMPLATE_EDIT_DATA.templateName});
    await expect(activeTemplateRow).toHaveCount(1, { timeout: 30000});

    // Verify Version 1
    await expect(activeTemplateRow.locator(GRID_LOCATORS.activeVersion)).toHaveText('1');

    console.log('\n📋 APPROVAL VERIFICATION');
    console.log('Template Name :', TEMPLATE_EDIT_DATA.templateName);
    console.log('Business      : Approved');
    console.log('Legal         : Approved');
    console.log('Compliance    : Approved');
    console.log('Version       : 1');

    console.log('✅ All approval stages completed and Version 1 verified.\n');

} catch (error) {
    console.error('❌ FAIL: Template approval flow failed.\n');
    console.error(error);
    throw error;
}



// ==================== CHANGE TEMPLATE STATUS ====================

try {
    // Step 41: Locate Approved Template
    const activeTemplateRow = page.getByRole('row').filter({
        has: page.locator(GRID_LOCATORS.templateName).getByText(
            TEMPLATE_EDIT_DATA.templateName,
            { exact: true }
        )
    });

    await expect(activeTemplateRow).toHaveCount(1, { timeout: 30000 });

    // Step 42: Hover and Open Action Menu
    await activeTemplateRow.hover();
    const actionMenu = page.locator(Add_Template.actionMenu).first();
    await actionMenu.click();

    // Step 43: Set Template as Active
    const setActiveOption = page.locator(Add_Template.setAsActiveOption).filter({ hasText: 'Set as Active' });

    await expect(setActiveOption).toBeVisible();
    await setActiveOption.click();
    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

    console.log('✅ Template activated successfully.');


// Step 44: Get Active Template Code
const approvedTemplateCode = (
    await activeTemplateRow
        .locator('[role="gridcell"]')
        .first()
        .innerText()
).trim();

console.log('Active Template Code:', approvedTemplateCode);

// Step 45: Generate Document Using the Active Template
await generateDocumentGridLoadingTest(
    page,
    approvedTemplateCode,
    TEMPLATE_EDIT_DATA.templateName
);


    // Step 46: Return to Template Library
    await page.locator(Add_Template.templateLibrary).click();
    await expect(page).toHaveURL('https://qa.outamatedocs.com/#/app/template-management/templates', { timeout: 30000 });
    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

    // Step 47: Verify Set as Inactive Option
    await activeTemplateRow.hover();
    await actionMenu.click();

    const setInactiveOption = page.locator(Add_Template.setAsInactiveOption).filter({ hasText: 'Set as Inactive' });

    // Step 48: Set Template as Inactive
    await setInactiveOption.click();

    await expect(page.locator(Add_Template.loader)).toBeHidden({ timeout: 60000 });

    console.log('✅ Template deactivated successfully.');

    // Step 49: Verify Set as Active Option
    await activeTemplateRow.hover();
    await actionMenu.click();

    await expect(setActiveOption).toBeVisible();

    console.log('✅ Template status change verification completed.');

} catch (error) {
    console.error('❌ Template status change verification failed.');
    console.error(error);
    throw error;
}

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

}
