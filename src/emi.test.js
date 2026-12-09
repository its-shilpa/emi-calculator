import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateEmi, validate } from "./emi.js";

test("₹10,00,000 at 10% for 240 months ≈ ₹9,650.22 EMI", () => {
  const { emi, totalInterest } = calculateEmi(1000000, 10, 240);
  assert.equal(emi.toFixed(2), "9650.22");
  assert.equal(Math.round(totalInterest), 1316052);
});

test("zero interest splits principal evenly", () => {
  const { emi, totalInterest } = calculateEmi(120000, 0, 12);
  assert.equal(emi, 10000);
  assert.equal(totalInterest, 0);
});

test("validation catches empty, negative, out-of-range and fractional tenure", () => {
  assert.ok(validate({ amount: "", rate: "10", tenure: "5", tenureUnit: "years" }).amount);
  assert.ok(validate({ amount: "50000", rate: "-1", tenure: "5", tenureUnit: "years" }).rate);
  assert.ok(validate({ amount: "50000", rate: "10", tenure: "31", tenureUnit: "years" }).tenure);
  assert.ok(validate({ amount: "50000", rate: "10", tenure: "2.5", tenureUnit: "years" }).tenure);
  assert.deepEqual(validate({ amount: "50000", rate: "10", tenure: "24", tenureUnit: "months" }), {});
});
