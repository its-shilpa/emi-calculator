# Loan EMI Calculator (React)

A small React component that calculates the monthly EMI, total interest and total payable for a loan.

## Run it

```bash
npm install
npm run dev     # opens on http://localhost:5173
npm test        # runs the calculation/validation tests (Node 18+)
```

## Features

- **Inputs:** loan amount (₹), annual interest rate (%), tenure in years or months (toggle converts the value).
- **Validation:** required fields, numeric only, sensible ranges (₹1,000 – ₹10 crore, 0 – 50 %, 1 – 30 years / 1 – 360 months), whole-number tenure. Errors show after a field is touched and are linked to inputs with `aria-describedby` for screen readers.
- **Output:** monthly EMI, principal, total interest, total payable, and a bar showing the principal vs. interest split. Results update live as you type.

## Formula

Reducing-balance EMI:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

`P` = principal, `r` = monthly rate (annual % ÷ 12 ÷ 100), `n` = number of months.
When the rate is 0, EMI = P ÷ n (avoids division by zero).

Example: ₹10,00,000 at 10 % for 20 years → EMI ₹9,650, total interest ≈ ₹13.16 lakh.

## Structure

```
src/
  emi.js             pure functions: calculateEmi(), validate(), LIMITS
  emi.test.js        unit tests (node:test)
  EmiCalculator.jsx  the component (UI + state)
  EmiCalculator.css  styles
  main.jsx           mounts the component
```

The calculation logic is kept separate from the UI so it can be tested on its own and reused.

## Possible improvements

- Amortization schedule (month-by-month principal/interest table)
- Sliders alongside the inputs
- Prepayment / part-payment scenarios
