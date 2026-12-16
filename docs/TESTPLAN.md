# COBOL Account Management System Test Plan

This plan describes the behavior implemented by the current COBOL application
for business-stakeholder validation. Unless stated otherwise, start a fresh
application process for each test. Each test assumes numeric amounts that can
be represented by the application's `PIC 9(6)V99` fields.

The application manages one general-purpose in-memory balance. It does not
capture student identity or implement student-specific rules such as tuition,
fees, financial aid, or account limits. Actual Result and Status are left blank
for the tester to complete.

| 1. Test Case ID | 2. Test Case Description | 3. Pre-conditions | 4. Test Steps | 5. Expected Result | 6. Actual Result | 7. Status (Pass/Fail) | 8. Comments |
|---|---|---|---|---|---|---|---|
| ACC-001 | Initialize and view the starting balance | Application is not running. | 1. Start the application.<br>2. Select **1. View Balance**. | The displayed current balance is `1000.00`. The menu is shown again. |  |  | Starting balance is held in program storage. |
| ACC-002 | Handle an invalid menu choice | Application is running at the menu with no account changes. | 1. Enter `5`.<br>2. Select **1. View Balance**. | The application reports an invalid choice, continues to the menu, and the balance remains `1000.00`. |  |  | Confirms an invalid choice does not end the application or change the balance. |
| ACC-003 | Credit the account | Fresh application; starting balance is `1000.00`. | 1. Select **2. Credit Account**.<br>2. Enter `125.00`.<br>3. Select **1. View Balance**. | A credit confirmation shows a new balance of `1125.00`. The subsequent balance view also shows `1125.00`. |  |  | Verifies addition and storage across operations. |
| ACC-004 | Credit zero | Fresh application; starting balance is `1000.00`. | 1. Select **2. Credit Account**.<br>2. Enter `0.00`.<br>3. Select **1. View Balance**. | The credit operation completes with a balance of `1000.00`; the subsequent view remains `1000.00`. |  |  | There is no explicit positive-amount validation. |
| ACC-005 | Debit less than the available balance | Fresh application; starting balance is `1000.00`. | 1. Select **3. Debit Account**.<br>2. Enter `250.00`.<br>3. Select **1. View Balance**. | A debit confirmation shows a new balance of `750.00`. The subsequent balance view also shows `750.00`. |  |  | Verifies subtraction and storage across operations. |
| ACC-006 | Debit the exact available balance | Fresh application; starting balance is `1000.00`. | 1. Select **3. Debit Account**.<br>2. Enter `1000.00`.<br>3. Select **1. View Balance**. | The debit is allowed because the balance equals the amount. The resulting balance is `0.00`, and the subsequent view remains `0.00`. |  |  | Boundary case for the sufficient-funds comparison. |
| ACC-007 | Reject a debit greater than the available balance | Fresh application; starting balance is `1000.00`. | 1. Select **3. Debit Account**.<br>2. Enter `1000.01`.<br>3. Select **1. View Balance**. | The application reports insufficient funds. No debit is applied, and the subsequent balance view is `1000.00`. |  |  | Verifies a rejected debit does not write a changed balance. |
| ACC-008 | Debit zero | Fresh application; starting balance is `1000.00`. | 1. Select **3. Debit Account**.<br>2. Enter `0.00`.<br>3. Select **1. View Balance**. | The debit operation completes with a balance of `1000.00`; the subsequent view remains `1000.00`. |  |  | Zero meets the sufficient-funds check; there is no explicit positive-amount validation. |
| ACC-009 | Apply multiple operations to the same account | Fresh application; starting balance is `1000.00`. | 1. Credit `100.00`.<br>2. Debit `40.00`.<br>3. View the balance. | The final balance is `1060.00`. Each operation uses the balance saved by the preceding operation. |  |  | Verifies state is shared across calls during one application run. |
| ACC-010 | Exit the application | Application is running at the menu. | 1. Select **4. Exit**. | The application displays its goodbye message and terminates without displaying another menu. |  |  |  |
| ACC-011 | Verify balance lifetime across application runs | Complete a credit in one application run, then exit. | 1. Start a new application process.<br>2. Select **1. View Balance**. | The new process displays the starting balance `1000.00`, rather than the balance from the previous run. |  |  | Current balance is in memory only; it is not persisted between runs. |
