export type OrderView = {
  id: string;
  product_name: string;
  amount: number;
  status: string;
  created_at: string;
  payment_method: string;
  downloadUrl: string | null;
  /** Account details the admin delivered to this paid order (Email / Password / Login block). */
  accountDetails?: string | null;
};

export function orderReference(id: string) {
  return id.slice(0, 8).toUpperCase();
}

export function paymentLabel(method: string) {
  if (method === 'nagad') return 'Nagad';
  if (method === 'paystation') return 'PayStation';
  if (method === 'paystation-sandbox') return 'PayStation (test)';
  return 'bKash';
}

export function orderStatus(order: OrderView) {
  if (order.status === 'cancelled') return 'Cancelled';
  if (order.status === 'test_paid') return 'Test payment (not delivered)';
  if (order.status === 'paid') return order.accountDetails ? 'Delivered' : order.downloadUrl ? 'Download ready' : 'Delivery pending';
  return 'Payment checking';
}

export function orderSceneText(text: string, order: OrderView) {
  const paid = order.status === 'paid';
  const status = orderStatus(order);
  const date = new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  if ((text.startsWith('Email:') || /Password:/.test(text)) && paid && order.accountDetails) return order.accountDetails;
  if (text.startsWith('Email:') || /Password:/.test(text)) return paid ? 'Find your delivery in My orders.' : 'Delivery is unavailable until payment is verified.';
  if (text === 'Your purchase is ready.') return paid ? 'Your payment is confirmed.' : order.status === 'cancelled' ? 'Your order was cancelled.' : 'Your order is received.';
  if (text === 'Payment received. Your login details are ready below.' && paid && order.accountDetails) return text;
  if (text === 'Payment received. Your login details are ready below.') return paid ? 'Open My orders to check your delivery.' : 'We will check your payment before delivery.';
  if (text.startsWith('Purchased 29 November')) return `Placed ${date} · ${status}`;
  if (text === '29 Nov 2026') return date;
  if (['Payment received', 'Ready to use', 'READY TO USE'].includes(text)) return status;
  if (text === 'Copy details') return 'View delivery';
  if (text === 'Total paid') return paid ? 'Total paid' : 'Order total';
  if (text === 'bKash') return paymentLabel(order.payment_method);
  if (/login details|login information/i.test(text)) return paid ? 'Check My orders for your delivery. Contact support with your order number if needed.' : 'Delivery will be available after payment verification.';
  return text.replaceAll('TL-1048', orderReference(order.id)).replaceAll('Canva Pro', order.product_name).replaceAll('৳ 990', `৳ ${new Intl.NumberFormat('en-BD').format(order.amount)}`);
}

export function orderReceipt(order: OrderView) {
  return `5xtools Order receipt\nOrder ${order.id}\n${order.product_name}\nOrder total ৳ ${new Intl.NumberFormat('en-BD').format(order.amount)}\nPayment method ${paymentLabel(order.payment_method)}\nStatus ${orderStatus(order)}\nPlaced ${order.created_at}\n${order.status === 'paid' ? 'Payment verified.' : 'This is an order receipt, not proof of payment.'}`;
}

export function downloadReceipt(order: OrderView) {
  const url = URL.createObjectURL(new Blob([orderReceipt(order)], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `5xtools-${orderReference(order.id)}-receipt.txt`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}