export function calculateOrderTotals(lineItems) {
  const gstPercent = Number(process.env.GST_PERCENT || 18);
  const shippingFlat = Number(process.env.SHIPPING_FLAT || 250);
  const freeAbove = Number(process.env.SHIPPING_FREE_ABOVE || 15000);

  const subtotal = lineItems.reduce((sum, item) => sum + Number(item.line_total), 0);
  const shippingCharge = subtotal >= freeAbove ? 0 : shippingFlat;
  const taxable = subtotal + shippingCharge;
  const gstAmount = Math.round(((taxable * gstPercent) / 100) * 100) / 100;
  const totalAmount = Math.round((taxable + gstAmount) * 100) / 100;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    shippingCharge,
    gstPercent,
    gstAmount,
    totalAmount,
  };
}

export function formatMoney(n) {
  return Number(n).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });
}
