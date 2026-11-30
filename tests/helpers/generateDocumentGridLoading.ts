
import { expect, Page } from '@playwright/test';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// LOCATORS
const GENERATE_DOCUMENT_LOCATORS = {

    //  GENERATE DOCUMENT PAGE 
    generateDocument: 'Generate Document',                                       // Sidebar menu to open Generate Document page
    loadingSpinner: 'ngx-spinner',                                               // Loading spinner displayed while the page loads

    // TEMPLATE SELECTION 
    template: '#template',                                                      // Template dropdown
    searchBox: 'Search by code or name',                                        // Search box to find a template by code or name
    templateOption: 'li[role="option"]',                                        // Dropdown options containing available templates
    templateCodeSpan: 'span.font-semibold',                                     // Element displaying the template code

    // FILE UPLOAD 
    fileUpload: 'input[type="file"]',                                           // File input to upload the JSON data file

    // GENERATE DOCUMENT 
    generateButton: 'Generate',                                                 // Button to generate the document

    // GENERATED DOCUMENTS GRID 
    generatedDocuments: 'Generated Documents',                                  // Page heading
    grid: '[role="grid"]',                                                      // Generated Documents grid
    templateNameHeader: 'Template Name',                                        // Template Name column header
    templateCodeHeader: 'Template Code',                                        // Template Code column header
    generatedRows: '.ag-center-cols-container [role="row"]',                    // Rows displayed in the grid
    templateCodeCell: '[role="gridcell"][col-id="templateCode"]'                // Template Code cell in each row
};

// TEST DATA
const GENERATE_DOCUMENT_DATA = {jsonFile: 'documentData.json'};

// Main function: Generate document and verify grid
export async function generateDocumentGridLoadingTest(
    page: Page,
    templateCode: string,
    templateName: string
) {
    console.log('\n📄 GENERATE DOCUMENT VERIFICATION - STARTED');

    try {
        // Step 1: Open Generate Document page
        await page.getByText(GENERATE_DOCUMENT_LOCATORS.generateDocument,{ exact: true }).click();
        await expect(page).toHaveURL('https://qa.outamatedocs.com/#/app/doc-processing/generate',{ timeout: 30000 });
        await expect(page.locator(GENERATE_DOCUMENT_LOCATORS.loadingSpinner)).toBeHidden({ timeout: 30000 });

        // Step 2: Verify empty form validation
        const generateButton = page.getByRole('button', {name: GENERATE_DOCUMENT_LOCATORS.generateButton,exact: true});
        await generateButton.click();
        const validationMessage = page.locator('.p-toast-message-error');
        await expect(validationMessage).toContainText('Please select a template and upload a data file.');
        console.log('✅ Empty form validation verified.');

       // Step 3: Select Active Template
        const template = page.locator(GENERATE_DOCUMENT_LOCATORS.template);
        await template.click();
        const searchBox = page.getByPlaceholder(GENERATE_DOCUMENT_LOCATORS.searchBox);
        await expect(searchBox).toBeVisible();
        await searchBox.fill(templateCode);

     // Find the template using its code
      const templateOption = page.locator(GENERATE_DOCUMENT_LOCATORS.templateOption).filter({ hasText: templateCode });
      await expect(templateOption.first()).toBeVisible({timeout: 30000});
      await templateOption.first().click();
      await expect(template).toContainText(templateCode);
      
    // Step 4: Upload JSON file
     const jsonFile = path.resolve(__dirname,'../../fixtures',GENERATE_DOCUMENT_DATA.jsonFile);
     await page.locator(GENERATE_DOCUMENT_LOCATORS.fileUpload).setInputFiles(jsonFile);
     await expect(page.getByText(GENERATE_DOCUMENT_DATA.jsonFile, { exact: true })).toHaveCount(1);
     console.log('✅ JSON file uploaded successfully.');

    // Step 5: Generate document
     await expect(generateButton).toBeEnabled();
     await generateButton.click();
     await expect(page).toHaveURL('https://qa.outamatedocs.com/#/app/doc-processing/generated-documents',{ timeout: 30000 });
     console.log('✅ Document generated successfully.');

    // Step 6: Verify Generated Documents grid
     await expect(page.getByText(GENERATE_DOCUMENT_LOCATORS.generatedDocuments,{ exact: true })).toHaveCount(1);

     const grid = page.locator(GENERATE_DOCUMENT_LOCATORS.grid);
     await expect(grid.getByRole('columnheader', {name: GENERATE_DOCUMENT_LOCATORS.templateNameHeader,exact: true})).toHaveCount(1);
     await expect(grid.getByRole('columnheader', {name: GENERATE_DOCUMENT_LOCATORS.templateCodeHeader,exact: true})).toHaveCount(1);

    // Step 7: Verify Generated Record
const generatedRow = page.locator(GENERATE_DOCUMENT_LOCATORS.generatedRows)
    .filter({ hasText: templateCode });

await expect(generatedRow.first()).toBeVisible({ timeout: 30000 });

// Verify Template Name
await expect(generatedRow.first()).toContainText(templateName);

// Get Actual Template Code from Generated Documents Grid
const generatedTemplateCode = (
    await generatedRow.first()
        .locator(GENERATE_DOCUMENT_LOCATORS.templateCodeCell)
        .innerText()
).trim();

// Verify Generated Code matches Active Template Code
expect(generatedTemplateCode).toBe(templateCode);

// Final Console Verification
console.log('\n📋 GENERATED DOCUMENT - GRID VERIFICATION');
console.log('Grid Name              : Generated Documents');
console.log('Template Name          :', templateName);
console.log('Active Template Code   :', templateCode);
console.log('Generated Template Code:', generatedTemplateCode);
console.log('Verification           : Template Code Matched');

console.log('✅ Generated Documents grid verified successfully.');

    } catch (error) {
        console.error('❌ Generate Document verification failed.');
        console.error(error);
        throw error;
    }
}
