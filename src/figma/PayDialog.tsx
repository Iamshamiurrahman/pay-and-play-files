// @ts-nocheck
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { createCartOrder } from '@/lib/orders.functions';
import { useStore } from './store';
import { money } from './products';

function PayInner(){
  const store=useStore(),navigate=useNavigate(),send=useServerFn(createCartOrder);
  const method=store.payMethod;
  const [trx,setTrx]=useState(''),[name,setName]=useState(store.customer.name),[phone,setPhone]=useState(store.customer.whatsapp),[email,setEmail]=useState(store.customer.email);
  const [agree,setAgree]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState('');

  const cards=method==='Cards';
  const number=method==='Nagad'?store.settings.nagad_number:store.settings.bkash_number;
  async function submit(e){e.preventDefault();setError('');
    if(!store.items.length){setError('Your cart is empty.');return;}
    if(!agree){setError('Please accept the Terms & Conditions, Return & Refund Policy and Privacy Policy.');return;}
    setBusy(true);
    try{const r=await send({data:{items:store.items.map(i=>({slug:i.product.id,quantity:i.quantity})),name,email,phone,method:method==='Nagad'?'nagad':'bkash',trxId:trx}});
      store.setCustomer({name,whatsapp:phone,email});
      store.completeOrder(method,r.ids,r.total,{name,whatsapp:phone,email});store.setPayMethod(null);navigate({to:'/order/received'});
    }catch(err){setError(err?.message?.includes('[')?'Please check your details and transaction ID.':(err?.message||'Could not place the order.'));}
    finally{setBusy(false);}
  }
  const field={display:'block',width:'100%',padding:'10px 12px',border:'1px solid #dedfd7',borderRadius:8,marginTop:6,font:'inherit'};
  return <div role="dialog" aria-modal="true" aria-label={'Pay with '+method} style={{position:'fixed',inset:0,background:'rgba(36,37,33,.45)',display:'grid',placeItems:'center',zIndex:1000,padding:16}} onClick={e=>{if(e.target===e.currentTarget)store.setPayMethod(null);}}>
    <form onSubmit={submit} style={{background:'#fbfaf6',borderRadius:16,padding:28,width:'100%',maxWidth:440,fontFamily:'Geist, sans-serif',color:'#242521',maxHeight:'90vh',overflow:'auto'}}>
      <h2 style={{fontSize:22,margin:'0 0 8px'}}>{cards?'Cards coming soon':'Pay '+money(store.total)+' with '+method}</h2>
      {cards?<><p style={{color:'#71736a'}}>Card payment is not available yet. Please use bKash or Nagad.</p><button type="button" onClick={()=>store.setPayMethod(null)} style={{marginTop:16,padding:'10px 18px',borderRadius:8,border:0,background:'#d94b25',color:'#fff'}}>OK</button></>:<>
      <p style={{color:'#71736a',lineHeight:1.5,margin:'0 0 16px'}}>Send <b>{money(store.total)}</b> to our {method} number <b>{number||'—'}</b> (Send Money), then enter the Transaction ID below. We confirm your payment and deliver your order.</p>
      <label style={{display:'block',marginBottom:12}}>Transaction ID<input required minLength={4} value={trx} onChange={e=>setTrx(e.target.value)} style={field} placeholder="e.g. 9BX7K2LQ"/></label>
      <label style={{display:'block',marginBottom:12}}>Full name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} style={field}/></label>
      <label style={{display:'block',marginBottom:12}}>WhatsApp number<input required minLength={6} value={phone} onChange={e=>setPhone(e.target.value)} style={field}/></label>
      <label style={{display:'block',marginBottom:12}}>Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} style={field}/></label>
      <label style={{display:'flex',gap:8,alignItems:'flex-start',fontSize:14,lineHeight:1.5}}><input type="checkbox" required checked={agree} onChange={e=>setAgree(e.target.checked)} style={{marginTop:4}}/><span>I have read and agree to the <a href="/terms-of-service" style={{color:'#d94b25'}} target="_blank" rel="noopener">Terms & Conditions</a>, <a href="/refund-policy" style={{color:'#d94b25'}} target="_blank" rel="noopener">Return & Refund Policy</a> and <a href="/privacy-policy" style={{color:'#d94b25'}} target="_blank" rel="noopener">Privacy Policy</a>.</span></label>
      {error&&<p role="alert" style={{color:'#b3261e'}}>{error}</p>}
      <div style={{display:'flex',gap:12,marginTop:16}}><button type="submit" disabled={busy||!agree} style={{flex:1,padding:'12px',borderRadius:8,border:0,background:'#d94b25',color:'#fff',cursor:'pointer'}}>{busy?'Placing order…':'Confirm order'}</button><button type="button" onClick={()=>store.setPayMethod(null)} style={{padding:'12px 18px',borderRadius:8,border:'1px solid #dedfd7',background:'transparent'}}>Cancel</button></div></>}
    </form></div>;
}
export function PayDialog(){const store=useStore();return store.payMethod?<PayInner key={store.payMethod}/>:null;}
