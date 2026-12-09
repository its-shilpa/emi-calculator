// Calculation and validation logic

export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, 
  rate: { min: 0, max: 50 }, 
  years: { min: 1, max: 30 },
  months: { min: 1, max: 360 },
};

/**
 * Monthly EMI using the standard reducing-balance formula:
 *   EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 * where P = principal, r = monthly rate (annual % / 12 / 100), n = months.
 * If the rate is 0, EMI is simply P / n.
 */
export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

function checkNumber(raw, label, { min, max }, { integer = false } = {}) {
  if (raw === "" || raw === null || raw === undefined) return `${label} is required.`;
  const n = Number(raw);
  if (!Number.isFinite(n)) return `${label} must be a number.`;
  if (integer && !Number.isInteger(n)) return `${label} must be a whole number.`;
  if (n < min || n > max)
    return `${label} must be between ${min.toLocaleString("en-IN")} and ${max.toLocaleString("en-IN")}.`;
  return null;
}

/** Returns an object of field → error message. Empty object means valid. */
export function validate({ amount, rate, tenure, tenureUnit }) {
  const errors = {};
  const a = checkNumber(amount, "Loan amount", LIMITS.amount);
  const r = checkNumber(rate, "Interest rate", LIMITS.rate);
  const t = checkNumber(
    tenure,
    tenureUnit === "years" ? "Tenure (years)" : "Tenure (months)",
    LIMITS[tenureUnit],
    { integer: true }
  );
  if (a) errors.amount = a;
  if (r) errors.rate = r;
  if (t) errors.tenure = t;
  return errors;
}
