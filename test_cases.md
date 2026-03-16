# Financial Tracking App - Test Cases & Use Cases

This document details the rigorous testing procedures to validate the core functionalities and financial scoring algorithms of the application.

## Test Environment
- **URL:** http://localhost:8000
- **Storage:** IndexedDB (Ensure the database is clean before running the full suite if starting afresh, or continue to see cumulative effects)

## Use Cases

### 1. Initial State Verification
**Action:** Load the application.
**Expected Result:** 
- The score should be "--" or the minimal baseline (0).
- Savings Ratio should be "--%".
- Debt Risk should be "--%".
- Emergency Fund should be "-- mo".
- Spending Pattern should indicate "Waiting for data".
- The "Recent Activity" list should display a "No transactions yet" empty state.

### 2. Income Registration
**Action:** Add an Income transaction.
- **Type:** Income
- **Amount:** 5000
- **Category:** Salary
- **Date:** Today
- **Note:** Initial monthly salary
**Expected Result:** 
- The recent activity list updates to show the transaction.
- The Overall Score increases from the baseline (e.g., jumps up because active tracking and income have been recorded).

### 3. Essential Expense Registration
**Action:** Add an Expense transaction.
- **Type:** Expense
- **Amount:** 1500
- **Category:** Housing & Utilities
- **Date:** Today
- **Note:** Rent payment
**Expected Result:** 
- The transaction list reflects the negative amount (-$1500).
- The spending pattern updates its category to "Housing".
- Score may adjust based on active tracking points.

### 4. Savings Contribution
**Action:** Add a Savings transaction.
- **Type:** Savings Deposit
- **Amount:** 1000
- **Category:** Other (or Salary if preferred, category matters less for savings metric)
- **Date:** Today
- **Note:** Transfer to savings account
**Expected Result:** 
- **Savings Ratio Check:** Total Income = 5000, Total Savings = 1000. Ratio should update to **20.0%**. The color of the ratio text should change to green (since it hits the >20% target).
- **Emergency Fund Check:** Total Savings = 1000. Monthly Expenses = 1500. Emergency fund should be `1000 / 1500 = 0.6 mo`.
- **Score Check:** The daily spend score should experience a significant increase due to the 20% savings ratio target being met, and partial emergency fund points.

### 5. Debt Risk Induction
**Action:** Add a Debt Repayment transaction.
- **Type:** Debt Repayment
- **Amount:** 2000
- **Category:** Other
- **Date:** Today
- **Note:** Credit card bill
**Expected Result:** 
- **Debt Risk Check:** Total Debt Payment = 2000. Income = 5000. Debt Risk should update to **40.0%**.
- **Debt Warning Check:** Because 40% is > 30% target, the text color should turn red and label should read "High risk".
- **Score Check:** The daily score should decrease or be penalized because the debt ceiling (30%) was breached.

### 6. Spending Pattern Shift
**Action:** Add multiple Expense transactions in a different category.
- **Type:** Expense
- **Amount:** 800
- **Category:** Food & Dining
**Action:** Add another Expense.
- **Type:** Expense
- **Amount:** 800
- **Category:** Food & Dining
**Expected Result:** 
- Total Food expenses = 1600. Total Housing = 1500.
- **Spending Pattern:** Should now display "Food" as the highest category.
- **High Allocation Warning:** Since 1600 is > 40% of 5000 (which is 2000), it might not trigger the >40% warning yet. If we add another 500 to Food (Total 2100), the UI should change the subtext to "High allocation warning".

### 7. Form Validation & Resilience
**Action:** Attempt to submit the form with no amount or an invalid amount (if possible via UI).
**Expected Result:** HTML5 native validation should prevent submission. Negative amounts should not be allowed due to `min="0.01"`.

## Testing Execution Instructions
Please execute the above use cases step-by-step and document the final values for the Score, Savings Ratio, Debt Risk, Emergency Fund, and Spending Pattern to verify accuracy.
