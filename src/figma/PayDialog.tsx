// @ts-nocheck
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { createCartOrder } from '@/lib/orders.functions';
import { startGatewayPayment } from '@/lib/payment.functions';
import { customerMessage } from '@/lib/paystation';
import { useStore } from './store';
import { money } from './products';

const muted={color:'#71736a',lineHeight:1.5,margin:'0 0 16px'};
const primary={flex:1,padding:'12px',borderRadius:8,border:0,background:'#d94b25',color:'#fff',cursor:'pointer'};
const secondary={padding:'12px 18px',borderRadius:8,border:'1px solid #dedfd7',background:'transparent'};

function PayInner(){
  const store=useStore(),navigate=useNavigate(),send=useServerFn(createCartOrder),startOnline=useServerFn(startGatewayPayment);
  const method=store.payMethod;
  const [trx,setTrx]=useState(''),[name,setName]=useState(store.customer.name),[phone,setPhone]=useState(store.customer.whatsapp),[email,setEmail]=useState(store.customer.email);
  const [agree,setAgree]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState('');

  const s=store.settings;
  const online=s.gateway_enabled;
  const cards=method==='Cards';
  const number=method==='Nagad'?s.nagad_number:s.bkash_number;
  // Manual Send Money needs the owner's number; never ask customers to pay an empty or unknown number.
  const manualReady=!online&&!cards&&!!number?.trim()&&!store.catalogError;
  const close=()=>store.setPayMethod(null);

  async function submit(e){e.preventDefault();setError('');
    if(!store.items.length){setError('Your cart is empty.');return;}
    if(!agree){setError('Please accept the Terms & Conditions, Return & Refund Policy and Privacy Policy.');return;}
    const details={name,whatsapp:phone,email};
    const items=store.items.map(i=>({slug:i.product.id,quantity:i.quantity}));
    setBusy(true);
    try{
      if(online){
        const r=await startOnline({data:{items,name,email,phone}});
        store.setCustomer(details);
        store.savePendingOrder(r.test?'PayStation (test)':'PayStation',r.orderIds,r.total,details);
        // Let the saved order reach browser storage before leaving for PayStation.
        await new Promise(res=>setTimeout(res,80));
        window.location.assign(r.paymentUrl);
        return;
      }
      const r=await send({data:{items,name,email,phone,method:method==='Nagad'?'nagad':'bkash',trxId:trx}});
      store.setCustomer(details);
      store.completeOrder(method,r.ids,r.total,details);close();navigate({to:'/order/received'});
    }catch(err){setError(customerMessage(err,online?'Could not open the payment page. Please try again.':'Could not place the order. Please check your details and try again.'));setBusy(false);}
    finally{if(!online)setBusy(false);}
  }

  const field={display:'block',width:'100%',padding:'10px 12px',border:'1px solid #dedfd7',borderRadius:8,marginTop:6,font:'inherit'};
  const customerFields=<>
    <label style={{display:'block',marginBottom:12}}>Full name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} style={field}/></label>
    <label style={{display:'block',marginBottom:12}}>WhatsApp number<input required minLength={6} value={phone} onChange={e=>setPhone(e.target.value)} style={field}/></label>
    <label style={{display:'block',marginBottom:12}}>Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} style={field}/></label>
    <label style={{display:'flex',gap:8,alignItems:'flex-start',fontSize:14,lineHeight:1.5}}><input type="checkbox" required checked={agree} onChange={e=>setAgree(e.target.checked)} style={{marginTop:4}}/><span>I have read and agree to the <a href="/terms-of-service" style={{color:'#d94b25'}} target="_blank" rel="noopener">Terms & Conditions</a>, <a href="/refund-policy" style={{color:'#d94b25'}} target="_blank" rel="noopener">Return & Refund Policy</a> and <a href="/privacy-policy" style={{color:'#d94b25'}} target="_blank" rel="noopener">Privacy Policy</a>.</span></label>
    {error&&<p role="alert" style={{color:'#b3261e'}}>{error}</p>}
  </>;

  let title,body;
  if(online){
    title='Pay '+money(store.total)+' securely';
    body=<>
      <p style={muted}>You’ll continue to PayStation’s secure payment page to pay <b>{money(store.total)}</b> with bKash, Nagad, Rocket, Upay or a Visa/Mastercard card. Your order is confirmed automatically once the payment succeeds.</p>
      {s.gateway_test&&<p role="note" style={{background:'#fff4d6',border:'1px solid #f0d48a',borderRadius:8,padding:'8px 12px',fontSize:14,margin:'0 0 16px'}}>Test mode: payments here are simulated and no order will be delivered.</p>}
      {customerFields}
      <div style={{display:'flex',gap:12,marginTop:16}}><button type="submit" disabled={busy||!agree} style={primary}>{busy?'Opening payment page…':'Continue to payment'}</button><button type="button" onClick={close} style={secondary}>Cancel</button></div>
    </>;
  }else if(cards){
    title='Cards coming soon';
    body=<><p style={{color:'#71736a'}}>Card payment is not available yet. Please use bKash or Nagad.</p><button type="button" onClick={close} style={{...primary,flex:'none',marginTop:16,padding:'10px 18px'}}>OK</button></>;
  }else if(!manualReady){
    title='Payment unavailable';
    body=<><p style={{color:'#71736a'}}>{store.catalogError?'We couldn’t load the payment details. Please refresh the page and try again.':method+' payment is not available right now. Please contact support or try again later.'}</p><button type="button" onClick={close} style={{...primary,flex:'none',marginTop:16,padding:'10px 18px'}}>OK</button></>;
  }else{
    title='Pay '+money(store.total)+' with '+method;
    body=<>
      <p style={muted}>Send <b>{money(store.total)}</b> to our {method} number <b>{number}</b> (Send Money), then enter the Transaction ID below. We check your payment and deliver your order.</p>
      <label style={{display:'block',marginBottom:12}}>Transaction ID<input required minLength={4} maxLength={40} pattern="[A-Za-z0-9]+" title="Letters and numbers only" value={trx} onChange={e=>setTrx(e.target.value)} style={field} placeholder="e.g. 9BX7K2LQ"/></label>
      {customerFields}
      <div style={{display:'flex',gap:12,marginTop:16}}><button type="submit" disabled={busy||!agree} style={primary}>{busy?'Placing order…':'Confirm order'}</button><button type="button" onClick={close} style={secondary}>Cancel</button></div>
    </>;
  }
  return <div role="dialog" aria-modal="true" aria-label={title} style={{position:'fixed',inset:0,background:'rgba(36,37,33,.45)',display:'grid',placeItems:'center',zIndex:1000,padding:16}} onClick={e=>{if(e.target===e.currentTarget&&!busy)close();}}>
    <form onSubmit={submit} style={{background:'#fbfaf6',borderRadius:16,padding:28,width:'100%',maxWidth:440,fontFamily:'Geist, sans-serif',color:'#242521',maxHeight:'90vh',overflow:'auto'}}>
      <h2 style={{fontSize:22,margin:'0 0 8px'}}>{title}</h2>
      {body}
    </form></div>;
}
export function PayDialog(){const store=useStore();return store.payMethod?<PayInner key={store.payMethod}/>:null;}
