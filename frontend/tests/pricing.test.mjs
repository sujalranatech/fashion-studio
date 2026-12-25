import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotals } from '../src/lib/pricing.ts';
test('standard shipping uses the stated free-shipping boundary', () => {
  assert.equal(calculateTotals(1999, 'standard').shippingFee, 150);
  assert.equal(calculateTotals(2000, 'standard').shippingFee, 0);
});
test('express shipping is charged even above the standard free-shipping threshold', () => {
  assert.equal(calculateTotals(5000, 'express').shippingFee, 199);
});
test('fractional prices produce a total that matches charged components', () => {
  const result = calculateTotals(100.15, 'standard');
  assert.equal(result.taxes, 5.01);
  assert.equal(result.grandTotal, 255.16);
  assert.equal(Math.round(result.grandTotal * 100), Math.round(result.subtotal * 100) + Math.round(result.taxes * 100) + Math.round(result.shippingFee * 100));
});
test('a configured zero tax rate leaves tax at zero', () => {
  assert.equal(calculateTotals(100, 'standard', 0).taxes, 0);
});
