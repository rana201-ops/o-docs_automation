import { test, expect } from '@playwright/test';

import { loginTest } from './helpers/login.js';
import { profileInformationTest } from './helpers/profileInformation.js';
import { docManagementGridLoadingTest } from './helpers/docManagementGridLoading.js';
import { templateLibraryTest } from './helpers/templateLibrary.js';
import { generateDocumentGridLoadingTest } from './helpers/generateDocumentGridLoading.js';
import { rejectionTest } from './helpers/rejection.js';

// Complete OutamateDocs E2E
test('Odocs-e2e', async ({ page }) => {

   await loginTest(page);                                                   // Login and Dashboard Verification
   const profilePassed = await profileInformationTest(page);                 // Profile Information Verification
   const docManagementPassed = await docManagementGridLoadingTest(page);     // Doc Management Grid Verification
   const templateDetails = await templateLibraryTest(page);                  // Template Library Verification
   
   await generateDocumentGridLoadingTest(page,templateDetails.templateCode,templateDetails.templateName); // Generate Document and Grid Verification
  await rejectionTest(
    page,
    templateDetails.templateName,
    templateDetails.templateCode
); // Rejection Verification


    // Final Assertion
    expect(profilePassed, 'Profile Information verification failed').toBe(true);
    expect(docManagementPassed, 'Doc Management verification failed').toBe(true);
});