// @ts-nocheck
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { startGatewayPayment } from '@/lib/payment.functions';
import { customerMessage } from '@/lib/paystation';
import { useStore } from './store';
import { money } from './products';
import { PromoCode } from './PromoCode';

const muted={color:'#71736a',lineHeight:1.5,margin:'0 0 16px'};
const primary={flex:1,padding:'12px',borderRadius:8,border:0,background:'var(--brand)',color:'#fff',cursor:'pointer'};
const secondary={padding:'12px 18px',borderRadius:8,border:'1px solid #dedfd7',background:'transparent'};

function PayInner(){
  const store=useStore(),navigate=useNavigate(),startOnline=useServerFn(startGatewayPayment);
  const method=store.payMethod;
  const [name,setName]=useState(store.customer.name),[phone,setPhone]=useState(store.customer.whatsapp),[email,setEmail]=useState(store.customer.email);
  const [agree,setAgree]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState('');

  const s=store.settings;
  const online=s.gateway_enabled&&!store.catalogError;
  const close=()=>store.setPayMethod(null);

  async function submit(e){e.preventDefault();setError('');
    if(!store.items.length){setError('Your cart is empty.');return;}
    if(!agree){setError('Please accept the Terms & Conditions, Return & Refund Policy and Privacy Policy.');return;}
    const details={name,whatsapp:phone,email};
    const items=store.items.map(i=>({slug:i.product.id,quantity:i.quantity}));
    setBusy(true);
    try{
      {
        const r=await startOnline({data:{items,name,email,phone,...(store.coupon?{coupon:store.coupon.code}:{})}});
        store.setCustomer(details);
        store.savePendingOrder(r.test?'PayStation (test)':'PayStation',r.orderIds,r.total,details);
        // Let the saved order reach browser storage before leaving for PayStation.
        await new Promise(res=>setTimeout(res,80));
        window.location.assign(r.paymentUrl);
        return;
      }
    }catch(err){setError(customerMessage(err,'Could not open the payment page. Please try again.'));setBusy(false);}
  }

  const field={display:'block',width:'100%',padding:'10px 12px',border:'1px solid #dedfd7',borderRadius:8,marginTop:6,font:'inherit'};
  const customerFields=<>
    <label style={{display:'block',marginBottom:12}}>Full name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} style={field}/></label>
    <label style={{display:'block',marginBottom:12}}>WhatsApp number<input required minLength={6} value={phone} onChange={e=>setPhone(e.target.value)} style={field}/></label>
    <label style={{display:'block',marginBottom:12}}>Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} style={field}/></label>
    <label style={{display:'flex',gap:8,alignItems:'flex-start',fontSize:14,lineHeight:1.5}}><input type="checkbox" required checked={agree} onChange={e=>setAgree(e.target.checked)} style={{marginTop:4}}/><span>I have read and agree to the <a href="/terms-of-service" style={{color:'var(--brand)'}} target="_blank" rel="noopener">Terms & Conditions</a>, <a href="/refund-policy" style={{color:'var(--brand)'}} target="_blank" rel="noopener">Return & Refund Policy</a> and <a href="/privacy-policy" style={{color:'var(--brand)'}} target="_blank" rel="noopener">Privacy Policy</a>.</span></label>
    {error&&<p role="alert" style={{color:'#b3261e'}}>{error}</p>}
  </>;

  let title,body;
  if(online){
    title='Pay '+money(store.total)+' securely';
    body=<>
      <div style={{margin:'0 0 16px',fontSize:14}}>
        {store.discount>0&&<div style={{display:'grid',gap:4,marginBottom:10}}>
          <div style={{display:'flex',justifyContent:'space-between'}}><span>Subtotal</span><span>{money(store.subtotal)}</span></div>
          <div style={{display:'flex',justifyContent:'space-between',color:'#1f6b3b'}}><span>Coupon {store.coupon.code}</span><span>− {money(store.discount)}</span></div>
          <div style={{display:'flex',justifyContent:'space-between',fontWeight:600}}><span>Total</span><span>{money(store.total)}</span></div>
        </div>}
        <PromoCode compact/>
      </div>
      <p style={muted}>You’ll continue to PayStation’s secure payment page to pay <b>{money(store.total)}</b> with bKash, Nagad, Rocket, Upay or a Visa/Mastercard card. Your order is confirmed automatically once the payment succeeds.</p>
      {s.gateway_test&&<p role="note" style={{background:'#fff4d6',border:'1px solid #f0d48a',borderRadius:8,padding:'8px 12px',fontSize:14,margin:'0 0 16px'}}>Test mode: payments here are simulated and no order will be delivered.</p>}
      {customerFields}
      <div style={{display:'flex',gap:12,marginTop:16}}><button type="submit" disabled={busy||!agree} style={primary}>{busy?'Opening payment page…':'Continue to payment'}</button><button type="button" onClick={close} style={secondary}>Cancel</button></div>
    </>;
  }else{
    // Payment is online-only (PayStation). Until it is switched on in admin, checkout cannot take payment.
    title='Payment unavailable';
    body=<><p style={{color:'#71736a'}}>{store.catalogError?'We couldn’t load the payment details. Please refresh the page and try again.':'Online payment is not available right now. Please try again a little later or contact support.'}</p><button type="button" onClick={close} style={{...primary,flex:'none',marginTop:16,padding:'10px 18px'}}>OK</button></>;
  }
  return <div role="dialog" aria-modal="true" aria-label={title} style={{position:'fixed',inset:0,background:'rgba(36,37,33,.45)',display:'grid',placeItems:'center',zIndex:1000,padding:16}} onClick={e=>{if(e.target===e.currentTarget&&!busy)close();}}>
    <form onSubmit={submit} style={{background:'#fbfaf6',borderRadius:16,padding:28,width:'100%',maxWidth:440,fontFamily:'Geist, sans-serif',color:'#242521',maxHeight:'90vh',overflow:'auto'}}>
      <h2 style={{fontSize:22,margin:'0 0 8px'}}>{title}</h2>
      {body}
    </form></div>;
}
export function PayDialog(){const store=useStore();return store.payMethod?<PayInner key={store.payMethod}/>:null;}
