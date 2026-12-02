
import { Page, expect } from '@playwright/test';

// Main function: Verify Version History

export async function verifyVersionHistory(
    page: Page,
    afterApproval: boolean,
    expectedFileName = '',
    expectedFileSize = '',
    expectedVersion = '1'
) {

    console.log('\n📋 VERSION HISTORY VERIFICATION STARTED');

    try {

        // Step 1: Verify Version History popup

        const popup = page.getByRole('dialog', { name: 'Version History' });
        await expect(popup).toBeVisible();

       // Find the expected document row

const rows = popup.locator('.ag-row[role="row"]');

const row = expectedFileName
    ? rows.filter({
        hasText: expectedFileName.substring(0, 25)
      }).first()
    : rows.first();

await expect(row).toBeVisible({ timeout: 30000 });
        // Step 2: Get Actual Version History Data

        const version = (await row.locator('[col-id="version"]').innerText()).trim();
        const status = (await row.locator('[col-id="templateStatus"]').innerText()).trim();
        const active = (await row.locator('[col-id="activeVersion"]').innerText()).trim();

        let hasError = false;

        if (afterApproval) {

            // After Approval - Get Actual Data

            console.log(`Version: ${version}`);
            console.log(`Status: ${status}`);
            console.log(`Active: ${active}`);

            // Verify After Approval

            if (
                version === expectedVersion &&
                status === 'Approved' &&
                active === 'Active'              
            ) {

                console.log('✅ VERSION HISTORY VERIFICATION PASSED');

            } else {

                console.log('\n❌ VERSION HISTORY VERIFICATION FAILED');

                if (version !== expectedVersion)
                  console.log(`Version | Expected: ${expectedVersion} | Actual: ${version}`);
                if (status !== 'Approved')
                    console.log(`Status | Expected: Approved | Actual: ${status}`);

                if (active !== 'Active')
                    console.log(`Active | Expected: Active | Actual: ${active}`);

                hasError = true;
            }

        } else {

            // After Add - Get Actual Data

            const name = (await row.locator('[col-id="documentMetadata.fileName"]').innerText()).trim();
            const size = (await row.locator('[col-id="Size"]').innerText()).trim();
            const approvedOn = (await row.locator('[col-id="approvedOn"]').innerText()).trim();
            const approvedBy = (await row.locator('[col-id="approvedBy"]').innerText()).trim();

            // Print Actual Values

            console.log(`File Name: ${name}`);
            console.log(`File Size: ${size}`);
            console.log(`Version: ${version}`);
            console.log(`Status: ${status}`);
            console.log(`Approved On: ${approvedOn || 'Empty'}`);
            console.log(`Approved By: ${approvedBy || 'Empty'}`);
            console.log(`Active: ${active}`);

            // Verify After Add

            if (
    name.includes(expectedFileName.substring(0, 25)) &&
    size === expectedFileSize &&
    version === 'Draft' &&
    status === 'Pending Business Approval' &&
    approvedOn === '' &&
    approvedBy === '' &&
    active === 'Inactive'
) {

    console.log('✅ VERSION HISTORY VERIFICATION PASSED\n');

} else {

    console.log('❌ VERSION HISTORY VERIFICATION FAILED/n');

    if (!name.includes(expectedFileName.substring(0, 25)))
        console.log(`File Name | Expected: ${expectedFileName} | Actual: ${name}`);

    if (size !== expectedFileSize)
        console.log(`File Size | Expected: ${expectedFileSize} | Actual: ${size}`);

    if (version !== 'Draft')
        console.log(`Version | Expected: Draft | Actual: ${version}`);

    if (status !== 'Pending Business Approval')
        console.log(`Status | Expected: Pending Business Approval | Actual: ${status}`);

    if (approvedOn !== '')
        console.log(`Approved On | Expected: Empty | Actual: ${approvedOn}`);

    if (approvedBy !== '')
        console.log(`Approved By | Expected: Empty | Actual: ${approvedBy}`);

    if (active !== 'Inactive')
        console.log(`Active | Expected: Inactive | Actual: ${active}`);

    hasError = true;
}
        }

        // Step 3: Close Version History popup

        await popup.locator('button.p-dialog-close-button').click();
        await expect(popup).toBeHidden();

        

        if (hasError) {
    throw new Error('Version History Verification Failed');
}
    } catch (error) {

        console.log('❌ VERSION HISTORY VERIFICATION FAILED');
        console.log(error);
        throw error;
    }
}
