// @ts-nocheck
// Maps the sample values baked into the Figma admin scenes (TL-1049, Nadia K., ACC-026, ...) to the
// real record shown on each screen, so the supplied layout displays live data.
export const fmt=(n:number)=>'৳ '+new Intl.NumberFormat('en-BD').format(Math.round((Number(n)||0)*100)/100);
export const ref=(id:string)=>'#'+String(id||'').slice(0,8).toUpperCase();
const longDate=(iso?:string)=>iso?new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}):'—';
const shortDate=(iso?:string)=>iso?new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Dhaka'}):'—';
const time=(iso?:string)=>iso?new Date(iso).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Dhaka'}):'—';
const k=(n:number)=>n>=1000?(n/1000).toFixed(1)+'k':String(Math.round(n));
export const methodLabel=(m:string,g?:string|null)=>(m==='paystation'?'PayStation':m==='paystation-sandbox'?'PayStation (test)':m==='nagad'?'Nagad':'bKash')+(g?' · '+g:'');
export const payState=(s:string)=>s==='paid'?'Paid':s==='test_paid'?'Test paid':s==='cancelled'?'Cancelled':s==='refunded'?'Refunded':'Pending';
export function fulfilmentOf(o,delivered){return delivered?'Delivered':o.status==='paid'?'Awaiting delivery':o.status==='test_paid'?'Test payment':o.status==='cancelled'?'Cancelled':o.status==='refunded'?'Refunded':'Awaiting payment';}
export const orderScreens=[13,14,15,16,49,50,52];
export const stockScreens=[11,51,54];

/** The real record each detail screen is about. */
export function current(snap,selected){
 const orders=snap.orders||[];
 const order=orders.find(o=>o.id===selected.orders)||orders.find(o=>o.status==='paid'&&!snap.deliveries?.[o.id])||orders[0];
 const stock=(snap.stock||[]).find(s=>s.id===selected.stock)||(snap.stock||[])[0];
 const product=(snap.products||[]).find(p=>p.id===selected.products)||(snap.products||[])[0];
 const row=(entity)=>{const rows=snap.datasets?.[entity]?.rows||[];return rows.find(r=>r.id===selected[entity])||rows[0];};
 return {order,stock,product,row};
}

export function bindings(number:number,snap,selected){
 const pairs:[string,string][]=[],exact:Record<string,string>={},metrics:Record<string,string>={};
 const s=snap.stats||{},{order,stock,product,row}=current(snap,selected);
 const counts={'Products':s.products,'Account stock':s.availableStock,'Orders':s.awaitingDelivery,'Refunds':s.refundsOpen,'Support':s.openTickets};
 if(number===1||number===37){/* chart values */
  metrics['FULFILLED REVENUE']=fmt(s.revenue6w);metrics['AWAITING DELIVERY']=String(s.awaitingDelivery??0);metrics['AVAILABLE ACCOUNTS']=String(s.availableStock??0);metrics['SUPPORT INBOX']=String(s.openTickets??0);
  pairs.push(['৳ 107,650',fmt(s.revenue6w)]);
  exact['116 delivered orders · last 6 weeks']=`${s.delivered6w??0} delivered of ${s.paid6w??0} paid orders · last 6 weeks`;
  exact['3 plans below stock threshold']=`${s.lowStockProducts??0} live products out of stock`;
  exact['11 paid orders']=`${s.awaitingDelivery??0} paid orders`;exact['3 stock alerts']=`${s.lowStockProducts??0} stock alerts`;
  exact['Waiting for a reply']=s.openTickets?'Waiting for a reply':'No open tickets';
  ['12.9k','14.9k','18.5k','16.3k','23.6k','21.4k'].forEach((v,i)=>exact[v]=k(s.weeks?.[i]||0));
 }
 const orders=snap.orders||[],stockAll=snap.stock||[],refunds=snap.datasets?.refunds?.rows||[];
 const paidAll=orders.filter(o=>o.status==='paid'),deliveredAll=paidAll.filter(o=>snap.deliveries?.[o.id]);
 const refundOpen=refunds.filter(r=>/review|new|pending/i.test(r.cells[4]||'')).length,refundDone=refunds.filter(r=>/approved/i.test(r.cells[4]||''));
 if(number===8){metrics['AVAILABLE']=String(stockAll.filter(x=>x.state==='Available').length);metrics['RESERVED']=String(stockAll.filter(x=>x.state==='Retired').length);metrics['ASSIGNED']=String(stockAll.filter(x=>x.state==='Assigned').length);metrics['LOW STOCK PLANS']=String(s.lowStockProducts??0);Object.assign(exact,{'RESERVED':'RETIRED','Waiting for delivery':'Not used for delivery','LOW STOCK PLANS':'OUT OF STOCK','Below configured threshold':'Live products with no account'});}
 if(number===12){metrics['TOTAL ORDERS']=String(orders.length);metrics['AWAITING DELIVERY']=String(s.awaitingDelivery??0);metrics['PAYMENT PENDING']=String(orders.filter(o=>o.status==='pending').length);metrics['REFUND REQUESTS']=String(refundOpen);exact['Last 6 weeks']='All time';}
 if(number===19){metrics['COLLECTED']=fmt(paidAll.reduce((a,o)=>a+o.amount,0));metrics['PENDING']=String(orders.filter(o=>o.status==='pending').length);metrics['FAILED']=String(orders.filter(o=>o.status==='cancelled').length);metrics['REFUNDED']=fmt(refundDone.reduce((a,r)=>a+(Number(String(r.cells[3]).replace(/[^\d.]/g,''))||0),0));Object.assign(exact,{'Last 6 weeks':'All time','2 orders':`${refundDone.length} order${refundDone.length===1?'':'s'}`,'Waiting on provider':'Waiting for payment','FAILED':'CANCELLED'});}
 if(number===37){metrics['FULFILLED REVENUE']=fmt(paidAll.reduce((a,o)=>a+o.amount,0));metrics['TOTAL ORDERS']=String(orders.length);metrics['DELIVERED ORDERS']=String(deliveredAll.length);metrics['REFUND REQUESTS']=String(refundOpen);exact['After ৳ 1,298 discounts']='Paid orders, all time';}
 if(number===39)exact['Available methods']='Checkout options';
 if(orderScreens.includes(number)&&order){
  const d=snap.deliveries?.[order.id],paid=order.status==='paid',amount=fmt(order.amount),payRef=order.trx_id||(order.payment_invoice?'INV '+order.payment_invoice:'—');
  for(const [a,b] of [['TL-1049',ref(order.id)],['TL-1048',ref(order.id)],['nadia@example.com',order.email],['rafi@example.com',order.email],['Nadia K.',order.customer_name],['Rafi H.',order.customer_name],['ChatGPT Plus',order.product_name],['Canva Pro Annual',order.product_name],['Canva Pro',order.product_name],['৳ 1,990',amount],['৳ 990',amount],['29 November 2026',longDate(order.created_at)],['EPS-1049',payRef],['EPS-1048',payRef],['1 month · Account access','Account access'],['1 year · Account access','Account access'],['1 month','Account access']])pairs.push([a,b]);
  const last=d?.history?.[d.history.length-1];
  Object.assign(exact,{'bKash':methodLabel(order.payment_method,order.gateway_method),'Paid':payState(order.status),'Awaiting delivery':fulfilmentOf(order,!!d),'Delivered':fulfilmentOf(order,!!d),'Replacement delivered':d&&d.history.length>1?'Replacement delivered':fulfilmentOf(order,!!d),'Awaiting assignment':d?'Delivered':paid?'Awaiting assignment':'Waiting for payment','3:40 PM':time(order.created_at),'3:42 PM':order.paid_at?time(order.paid_at):'—','3:45 PM':d?time(last?.at||d.deliveredAt):'—','Payment confirmed':paid?'Payment confirmed':'Payment not confirmed yet','Ready for an account':paid?'Ready for an account':'Waiting for payment','Payment is confirmed. Select available stock or enter a complete account information block.':paid?'Payment is confirmed. Select available stock or enter a complete account information block.':'Payment is not confirmed yet. Delivery unlocks once the order is paid.','No credentials have been delivered to this order yet.':d?'Account details are saved to this order.':'No credentials have been delivered to this order yet.','Account ACC-026 delivered':`Account ${d?.stockId||''} delivered`.replace('  ',' '),'Account ACC-014 delivered':`Account ${d?.history?.[0]?.stockId||''} delivered`.replace('  ',' '),'Replacement ACC-024 delivered':`Replacement ${last?.stockId||''} delivered`.replace('  ',' '),'ACC-014':d?.history?.[0]?.stockId||'Manual entry','Payment confirmed. No matching account record is available for this plan.':paid?'Payment confirmed. No matching account record is available for this product.':'Payment is not confirmed yet.'});
  if(number===14){exact['Order']='Order';exact['Buyer']='Buyer';}
 }
 if(stockScreens.includes(number)&&stock){
  const o=(snap.orders||[]).find(x=>x.id===stock.orderId);
  for(const [a,b] of [['ACC-026',stock.id],['ACC-014',stock.id],['ChatGPT Plus',stock.product],['Canva Pro',stock.product],['TL-1049',o?ref(o.id):'Not assigned'],['TL-1048',o?ref(o.id):'Not assigned'],['26 Nov 2026 · Store admin',stock.added+' · Store admin']])pairs.push([a,b]);
  Object.assign(exact,{'1 month':stock.plan||'—','Available':stock.state,'Assigned':stock.state,'Not assigned':o?ref(o.id):'Not assigned'});
 }
 if(number===3||number===53){if(product)pairs.push(['Canva Pro',product.name]);}
 if(number===18){const r=row('customers');if(r){const email=r.cells[1],list=(snap.orders||[]).filter(o=>o.email.toLowerCase()===email),first=list[list.length-1];pairs.push(['rafi@example.com',email],['Rafi H.',list[0]?.customer_name||email],['CUS-001',list[0]?.phone||'—'],['Joined November 2026','First order '+(first?new Date(first.created_at).toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'—')]);exact['Not provided']=list[0]?.phone||'Not provided';metrics['TOTAL ORDERS']=String(list.length);metrics['TOTAL SPENT']=fmt(list.filter(o=>o.status==='paid').reduce((a,o)=>a+o.amount,0));metrics['DELIVERED']=String(list.filter(o=>snap.deliveries?.[o.id]).length);metrics['SUPPORT TICKETS']=String((snap.datasets?.tickets?.rows||[]).filter(t=>t.cells[1]?.toLowerCase().includes(email)).length);}}
 if(number===20){const o=(snap.orders||[]).find(x=>x.id===selected.payments)||order;if(o){const d=snap.deliveries?.[o.id];pairs.push(['PAY-1049 / Payment',(o.trx_id||ref(o.id))+' / Payment'],['PAY-1049',o.trx_id||ref(o.id)],['TL-1049',ref(o.id)],['ChatGPT Plus · 1 month',o.product_name],['ChatGPT Plus',o.product_name],['Nadia K.',o.customer_name],['৳ 1,990',fmt(o.amount)],['EPS-1049',o.payment_invoice||o.trx_id||'—'],['29 Nov 2026 · 3:42 PM',o.paid_at?shortDate(o.paid_at)+' · '+time(o.paid_at):'Not received']);Object.assign(exact,{'Paid':payState(o.status),'bKash':methodLabel(o.payment_method,o.gateway_method),'Awaiting delivery':fulfilmentOf(o,!!d),'3:40 PM':time(o.created_at),'3:42 PM':o.paid_at?time(o.paid_at):'—','Provider confirmed success':o.paid_at?'Payment confirmed':'Waiting for confirmation','Order marked paid':o.status==='paid'?'Order marked paid':'Order not paid yet'});}}
 if(number===22){const r=row('refunds');if(r){const [orderPart,customer]=(r.cells[1]||'').split(' / ');pairs.push(['RF-001',r.cells[0].split('\n')[0]],['TL-1009',orderPart||'—'],['Canva Pro · 1 year',r.cells[2]||'—'],['Canva Pro',r.cells[2]||'—'],['৳ 990',r.cells[3]||'—']);exact['The customer reports that the supplied account could not be activated.']=r.data?.Message||r.data?.['Reason']||'No message from the customer.';}}
 if(number===35){const r=row('tickets');if(r){const [id,subject]=(r.cells[0]||'').split('\n'),[name,email]=(r.cells[1]||'').split('\n');pairs.push(['SUP-001',id||'—'],['Cannot sign in',subject||'Support request'],['rafi@example.com',email||'—'],['Rafi H.',name||'—'],['TL-1048',r.cells[2]||'—'],['Today · 3:50 PM',r.cells[3]||'—']);exact['I found the account details in my order history, but I need help signing in.']=r.data?.Message||'—';exact['Canva Pro']='—';exact['Delivered']='—';}}
 if(number===5){const r=row('plans');exact['Canva Pro / Plans & pricing']='Plans & pricing';exact['Annual plan']=r?.cells[0]?String(r.cells[0]).split('\n')[0]:'New plan';}
 if(number===36){const r=row('requests');exact['REQ-001 / Claude']=r?String(r.cells[0]||'Request').split('\n').join(' / '):'No request selected';if(r){exact['Looking for a personal plan for research and writing.']=r.data?.['Customer note']||'—';exact['buyer.one@example.com']=r.cells[1]||'—';exact['Monthly']=r.cells[2]||'—';}}
 return {pairs:pairs.filter(([a,b])=>a&&b!==undefined).sort((x,y)=>y[0].length-x[0].length),exact,metrics,counts};
}
