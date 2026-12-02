
import { Page, expect } from '@playwright/test';

export async function verifyChangeLogs(
    page: Page,
    stage: 'Add' | 'Edit' | 'Approval' | 'Version 2',
    templateName: string,
    expectedFields: string[],
    expectedValues: Record<string, string>
): Promise<boolean> {

    console.log(`\n📋 ${stage.toUpperCase()} CHANGE LOGS VERIFICATION`);

    // STEP 1: CHECK PAGE

    if (page.isClosed()) {
        throw new Error('Template Library page is already closed.');
    }

   // STEP 2: WAIT FOR GRID LOADING

await expect(page.locator('ngx-spinner'))
    .toBeHidden({ timeout: 60000 });

await expect(page.locator('.ngx-spinner-overlay'))
    .toBeHidden({ timeout: 60000 });

// STEP 3: FIND TEMPLATE

const templateRow = page.locator('.ag-row[role="row"]')
    .filter({ hasText: templateName })
    .first();

await expect(templateRow).toBeVisible({ timeout: 30000 });

// Wait again before hover
await expect(page.locator('.ngx-spinner-overlay'))
    .toBeHidden({ timeout: 60000 });

// OPEN CHANGE LOGS

await templateRow.hover();

const actionButton = page.locator(
    'intd-grid-actions button:has(span.pi-ellipsis-v)'
).first();

await expect(actionButton).toBeVisible({ timeout: 15000 });
await actionButton.click();

await page.getByRole('menuitem', {
    name: 'Change Logs',
    exact: true
}).click({ timeout: 15000 });

await expect(page).toHaveURL(/template-change-logs/);

    // STEP 4: GET ACTUAL CHANGE LOGS

    const fieldCells = page.locator(
        'intd-change-logs [role="gridcell"][col-id="fieldName"]'
    );

    const descriptionCells = page.locator(
        'intd-change-logs [role="gridcell"][col-id="description"]'
    );

    await expect(fieldCells.first()).toBeVisible({
        timeout: 60000
    });

    const fields = await fieldCells.allInnerTexts();
    const descriptions = await descriptionCells.allInnerTexts();

    const allLogs = fields.map((field, i) => {

        const description = descriptions[i]?.trim() || '';
        const parts = description.split("'");

        const value = parts.length > 1
            ? parts[parts.length - 2].trim()
            : description;

        return {
            field: field.trim(),
            value
        };
    });

    // STEP 5: FILTER STAGE-WISE RECORDS

    let actualLogs = allLogs;

    if (stage === 'Edit') {
        actualLogs = allLogs.slice(0, 7);
    }

    if (stage === 'Approval') {
        actualLogs = allLogs.slice(0, 3);
    }
    if (stage === 'Version 2') {
    actualLogs = allLogs.filter(item =>
        item.field === 'Active Version' &&
        item.value === '2'
    ).slice(0, 1);
}

    // STEP 6: DISPLAY ALL FIELD NAMES AND VALUES

    console.log('\n📋 CHANGE LOGS DETAILS');

    actualLogs.forEach(item => {
        console.log(`${item.field} : ${item.value}`);
    });

    // STEP 7: FIELD NAME ALIASES

    const fieldAliases: Record<string, string> = {
        'Department Id': 'Department',
        'Document Sub Type': 'Sub Document Type'
    };

    // Latest Uploaded Version is treated as Active Version only in Add.
    if (stage === 'Add') {
        fieldAliases['Latest Uploaded Version'] = 'Active Version';
    }

    // STEP 8: FIELD NAME AND DESCRIPTION VALUE ASSERTION

    const mismatches: string[] = [];
    let finalPassed = true;

    for (const expectedField of expectedFields) {

        const actualItem = actualLogs.find(item =>
            item.field === expectedField ||
            fieldAliases[item.field] === expectedField
        );

        // FIELD NOT FOUND

        if (!actualItem) {

            mismatches.push(
                `Field Name | Expected: ${expectedField} | Actual: Not Found`
            );

            expect.soft(
                actualLogs.map(item => item.field),
                `Field Not Found: ${expectedField}`
            ).toContain(expectedField);

            finalPassed = false;
            continue;
        }

        // FIELD NAME ASSERTION

        if (actualItem.field !== expectedField) {

            mismatches.push(
                `Field Name | Expected: ${expectedField} | Actual: ${actualItem.field} | Value: ${actualItem.value}`
            );

            expect.soft(
                actualItem.field,
                `Field Name Mismatch: ${expectedField}`
            ).toBe(expectedField);

            finalPassed = false;
        }

        // DESCRIPTION VALUE ASSERTION

        const expectedValue = expectedValues[expectedField];

        if (expectedValue === undefined) {

            mismatches.push(
                `Expected Value Not Defined: ${expectedField}`
            );

            finalPassed = false;
            continue;
        }

        expect.soft(
            actualItem.value,
            `Description Value Mismatch: ${expectedField}`
        ).toBe(expectedValue);

        if (actualItem.value !== expectedValue) {

            mismatches.push(
                `Field Value (${expectedField}) | Expected: ${expectedValue} | Actual: ${actualItem.value}`
            );

            finalPassed = false;
        }
    }

    // STEP 9: DISPLAY ONLY MISMATCHES

    console.log('\n🔍 MISMATCH DETAILS');

    if (mismatches.length > 0) {

        mismatches.forEach(item => {
            console.log(`❌ ${item}`);
        });

    } else {

        console.log('All expected fields and values matched.');
    }

    // STEP 10: FINAL RESULT

    if (finalPassed) {
        console.log(`\n✅ ${stage.toUpperCase()} CHANGE LOGS PASSED`);
    } else {
        console.log(`\n❌ ${stage.toUpperCase()} CHANGE LOGS FAILED`);
    }

    // STEP 11: BACK TO TEMPLATE LIBRARY

    await page.getByRole('button', {
        name: 'Back',
        exact: true
    }).click();

    await expect(page).toHaveURL(/template-management\/templates/);
    
await expect(page.locator('ngx-spinner'))
    .toBeHidden({ timeout: 60000 });

await expect(page.locator('.ngx-spinner-overlay'))
    .toBeHidden({ timeout: 60000 });

    // STEP 12: RETURN RESULT

    return finalPassed;
}
