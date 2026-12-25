export function calculateTotals(subtotal: number, deliverySpeed: string, taxRate = 0.05) {
  const round = (amount: number) => Math.round(amount * 100) / 100;
  const shippingFee = deliverySpeed === 'express' ? 199 : subtotal > 1999 ? 0 : 150;
  const taxes = round(subtotal * taxRate);
  return { subtotal: round(subtotal), shippingFee, taxes, grandTotal: round(subtotal + shippingFee + taxes) };
}
