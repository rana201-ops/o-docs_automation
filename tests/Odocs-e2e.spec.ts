
import { test } from '@playwright/test';
import { loginTest } from './helpers/login.js';
import { profileInformationTest } from './helpers/profileInformation.js';
// import { generateDocumentGridLoadingTest } from './helpers/generateDocumentGridLoading.js';
import { docManagementGridLoadingTest } from './helpers/docManagementGridLoading.js';
import { templateLibraryTest } from './helpers/templateLibrary.js';

// Complete OutamateDocs E2E
test('Odocs-e2e', async ({ page }) => {

await loginTest(page);                             // Login and Dashboard Verification
await profileInformationTest(page);               // Profile Information Verification
// await generateDocumentGridLoadingTest(page); // Generate Document and Grid Verification
await docManagementGridLoadingTest(page);     // Doc Management Grid Verification
await templateLibraryTest(page);              // Template Library Add, Edit, Approval and Status Verification
});
