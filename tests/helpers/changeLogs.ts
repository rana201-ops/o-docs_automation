
import { Page, expect } from '@playwright/test';

export async function verifyChangeLogs(
    page: Page,
    stage: 'Add' | 'Edit' | 'Approval',
    templateName: string,
    expectedFields: string[],
    expectedValues: Record<string, string>
): Promise<boolean> {

    console.log(`\n📋 ${stage.toUpperCase()} CHANGE LOGS VERIFICATION`);

    // STEP 1: FIND TEMPLATE

    if (page.isClosed()) {
        throw new Error('Template Library page is already closed.');
    }

    const templateRow = page.locator('.ag-row[role="row"]').filter({hasText: templateName}).first();

    await expect(templateRow).toBeVisible({ timeout: 30000 });

   // STEP 2: OPEN CHANGE LOGS

await templateRow.hover();

// Find the action button
const actionButton = page.locator('intd-grid-actions button:has(span.pi-ellipsis-v)').first();
await expect(actionButton).toBeVisible({timeout: 15000});
await actionButton.click();

await page.getByRole('menuitem', {name: 'Change Logs',exact: true}).click({ timeout: 15000 });

await expect(page).toHaveURL(/template-change-logs/);

    // STEP 3: GET ACTUAL CHANGE LOGS

    const fieldCells = page.locator('intd-change-logs [role="gridcell"][col-id="fieldName"]');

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

    // STEP 4: FILTER STAGE-WISE RECORDS

    let actualLogs = allLogs;

    if (stage === 'Edit') {
        actualLogs = allLogs.slice(0, 7);
    }

    if (stage === 'Approval') {
        actualLogs = allLogs.slice(0, 3);
    }

    // STEP 5: ADD FIELD COUNT AND NAME CHECKS

    let countPassed = true;
    let namePassed = true;

    if (stage === 'Add') {

    
        console.log(`Expected Fields: ${expectedFields.length}`);
        console.log(`Actual Fields  : ${actualLogs.length}`);

        countPassed = actualLogs.length === expectedFields.length;

        if (countPassed) {
            console.log('✅ Total fields matched.');
        } else {
            console.log(
                `❌ Field count mismatch | Expected: ${expectedFields.length} | Actual: ${actualLogs.length}`
            );
        }

        const actualFieldNames = actualLogs.map(
            item => item.field
        );

        const extraFields = actualFieldNames.filter(
            field => !expectedFields.includes(field)
        );

        const missingFields = expectedFields.filter(
            field => !actualFieldNames.includes(field)
        );

        namePassed =
            extraFields.length === 0 &&
            missingFields.length === 0;

        extraFields.forEach(field => {
            console.log(`❌ Extra Field: ${field}`);
        });

        missingFields.forEach(field => {
            console.log(`❌ Missing Field: ${field}`);
        });

        if (namePassed) {
            console.log('✅ All field names are correct.');
        }
    }

    // STEP 6: FIELD VALUE CHECK
     console.log('\n🔍 FIELD VALUE VERIFICATION'); 
    let valuesPassed = true;
   const verifiedFields = new Set<string>();

    for (const item of actualLogs) {

        const field = item.field;

        // Check only expected fields
        if (!expectedFields.includes(field)) {
    console.log(`⚠️ ${field}: ${item.value}`);
    continue;
}

        const expected = expectedValues[field];

        if (expected === undefined) {
            console.log(`❌ Expected value not defined for: ${field}`);
            valuesPassed = false;
            continue;
        }

        if (item.value === expected) {

            console.log(`✅ ${field}: ${item.value}`);
            verifiedFields.add(field);

        } else {

            console.log(`❌ ${field} | Expected: ${expected} | Actual: ${item.value}`);

            valuesPassed = false;
        }
    }

    // STEP 7: CHECK ALL EXPECTED VALUES ONLY FOR ADD

    if (stage === 'Add') {

        const unverifiedFields = expectedFields.filter(field => !verifiedFields.has(field) );

        if (unverifiedFields.length > 0) {
           valuesPassed = false;
           console.log(
                `❌ Value not verified: ${unverifiedFields.join(', ')}`
            );
        }
    }

    // STEP 8: FINAL RESULT

const finalPassed = stage === 'Add'
    ? countPassed && namePassed && valuesPassed
    : valuesPassed;

if (finalPassed) {
    console.log(`✅ ${stage.toUpperCase()} CHANGE LOGS PASSED`);
} else {
    console.log(`❌ ${stage.toUpperCase()} CHANGE LOGS FAILED`);
}

// STEP 9: BACK TO TEMPLATE LIBRARY

await page.getByRole('button', {
    name: 'Back',
    exact: true
}).click();

await expect(page).toHaveURL(/template-management\/templates/);

// STEP 10: SOFT ASSERTION

expect.soft(
    finalPassed,
    `${stage.toUpperCase()} CHANGE LOGS VERIFICATION FAILED`
).toBe(true);

return finalPassed;
}
