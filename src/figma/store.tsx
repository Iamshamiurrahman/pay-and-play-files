// @ts-nocheck
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { products, type Brand } from './products';
import { getCatalog } from '@/lib/catalog.functions';
import { checkCoupon } from '@/lib/payment.functions';
import { applyBrand } from './brand';
export type HomeReview={name:string;rating:number;text:string;product:string;slug:string;createdAt:string};
export type AppliedCoupon={code:string;discount:number;label:string};
export type Customer={name:string;whatsapp:string;email:string};
export type DemoOrder={id:string;fullIds:string[];product:Brand;quantity:number;total:number;payment:string;customer:Customer;createdAt:string};
type Dialog={title:string;kind:'support'|'signin'|'policy'|'promo';body?:string}|null;
function useModel(){
 const [cart,setCart]=useState<Partial<Record<Brand,number>>>({});
 const [customer,setCustomer]=useState<Customer>({name:'',whatsapp:'',email:''});
 const [orders,setOrders]=useState<DemoOrder[]>([]);
 const [lastOrder,setLastOrder]=useState<DemoOrder|null>(null);
 const [dialog,setDialog]=useState<Dialog>(null);
 const [notice,setNotice]=useState('');
 const [ready,setReady]=useState(false);
 const [access,setAccess]=useState<string[]>([]);
 const [payMethod,setPayMethod]=useState<string|null>(null);
 const [settings,setSettings]=useState({bkash_number:'',nagad_number:'',whatsapp:'',announcement:'',brand:'',facebook:'',gateway_enabled:false,gateway_test:false});
 const [reviews,setReviews]=useState<HomeReview[]>([]);
 const [catalogError,setCatalogError]=useState(false);const [supportOpen,setSupportOpen]=useState(false);const [banners,setBanners]=useState({});const [categoryImages,setCategoryImages]=useState<Record<string,string>>({});
 const [,setCatalogVersion]=useState(0);
 const [coupon,setCoupon]=useState<AppliedCoupon|null>(null);
 useEffect(()=>{getCatalog().then(c=>{for(const row of c.products){const p=products.find(x=>x.id===row.slug);if(p){p.name=row.name;p.price=row.price;if(row.tagline)p.description=row.tagline;p.details=row.description||'';p.available=row.available;p.sold=row.sold;p.image=row.image_url;p.oldPrice=row.old_price;p.featured=row.featured;p.rating=row.rating;p.reviews=row.reviews;}}setSettings(c.settings);applyBrand(c.settings.brand);setReviews(c.reviews||[]);setBanners(c.banners||{});setCategoryImages(c.categoryImages||{});setCatalogError(false);setCatalogVersion(v=>v+1);}).catch(()=>setCatalogError(true));},[]);
 useEffect(()=>{try{const s=JSON.parse(localStorage.getItem('5xtools-desktop-v1')||'null');if(s){const valid:Partial<Record<Brand,number>>={};for(const p of products){const n=s.cart?.[p.id];if(Number.isInteger(n)&&n>0&&n<=20)valid[p.id]=n;}setCart(valid);if(typeof s.coupon?.code==='string'&&s.coupon.code.length<=40)setCoupon({code:s.coupon.code,discount:0,label:''});if(typeof s.customer?.name==='string'&&typeof s.customer?.email==='string'&&typeof s.customer?.whatsapp==='string')setCustomer(s.customer);if(Array.isArray(s.orders)){const saved=s.orders.filter((o:DemoOrder)=>products.some(p=>p.id===o.product)&&typeof o.total==='number'&&Array.isArray(o.fullIds)&&o.fullIds.length>0&&o.fullIds.every(id=>/^[0-9a-f-]{36}$/i.test(id)));setOrders(saved);setLastOrder(saved[0]||null);}}}catch{}setReady(true);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('5xtools-desktop-v1',JSON.stringify({cart,customer,orders,coupon:coupon&&{code:coupon.code}}));}catch{}},[cart,customer,orders,coupon,ready]);
 useEffect(()=>{if(!notice)return;const t=window.setTimeout(()=>setNotice(''),3000);return()=>window.clearTimeout(t);},[notice]);
 const items=products.filter(p=>(cart[p.id]||0)>0).map(product=>({product,quantity:cart[product.id]||1}));
 const subtotal=items.reduce((s,i)=>s+i.product.price*i.quantity,0);
 // The discount shown is the server's answer for this exact cart; payment recomputes it again on the server.
 const discount=items.length&&coupon?Math.min(coupon.discount,subtotal):0;const total=subtotal-discount;
 const cartKey=items.map(i=>i.product.id+':'+i.quantity).join(',');
 async function applyCoupon(code:string){const clean=code.trim().toUpperCase();if(!clean)return {ok:false,message:'Enter a coupon code.'};if(!items.length)return {ok:false,message:'Add a product to your cart first.'};try{const r=await checkCoupon({data:{code:clean,items:items.map(i=>({slug:i.product.id,quantity:i.quantity}))}});if(r.ok)setCoupon({code:r.code,discount:r.discount,label:r.label});return r;}catch{return {ok:false,message:'Could not check this coupon. Please try again.'};}}
 function removeCoupon(){setCoupon(null);}
 // Cart changed (or a saved code was restored): ask the server again so the discount always matches the cart.
 useEffect(()=>{if(!ready||!coupon)return;if(!items.length){setCoupon(null);return;}let live=true;const code=coupon.code;checkCoupon({data:{code,items:items.map(i=>({slug:i.product.id,quantity:i.quantity}))}}).then(r=>{if(!live)return;if(r.ok)setCoupon(c=>c&&c.code===code?{code:r.code,discount:r.discount,label:r.label}:c);else{setCoupon(c=>c&&c.code===code?null:c);setNotice(`Coupon ${code} removed: ${r.message}`);}}).catch(()=>{});return()=>{live=false;};},[ready,cartKey,coupon?.code]);
 function change(id:Brand,delta:number){setCart(old=>{const n={...old};const value=Math.max(0,Math.min(20,(n[id]||0)+delta));if(value)n[id]=value;else delete n[id];return n;});}
 function add(id:Brand){change(id,1);setNotice('Added to your cart.');}
 function reset(){setCart({});setCoupon(null);setCustomer({name:'',whatsapp:'',email:''});setLastOrder(null);setAccess([]);}
 function completeOrder(method:string,ids:string[],total:number,details=customer){const first=items[0],id=ids[0];if(!first||!id)throw new Error('Order confirmation is incomplete.');const o:DemoOrder={id,fullIds:ids,product:first.product.id,quantity:first.quantity,total,payment:method,customer:details,createdAt:new Date().toISOString()};setLastOrder(o);setCart({});setCoupon(null);setOrders(old=>[o,...old]);setNotice('Order placed. We will confirm your payment soon.');return o;}
 // Gateway checkout: remember the orders before leaving for PayStation, keep the cart until payment is confirmed.
 function savePendingOrder(method:string,ids:string[],total:number,details=customer){const first=items[0];if(!first||!ids[0])return null;const o:DemoOrder={id:ids[0],fullIds:ids,product:first.product.id,quantity:first.quantity,total,payment:method,customer:details,createdAt:new Date().toISOString()};setOrders(old=>[o,...old.filter(x=>x.id!==o.id)]);return o;}
 function finishOrder(ids:string[]){const o=orders.find(x=>ids.some(id=>x.fullIds.includes(id)));if(o){setLastOrder(o);setCart({});setCoupon(null);}return o||null;}
 return {reviews,payMethod,setPayMethod,settings,banners,categoryImages,supportOpen,setSupportOpen,catalogError,savePendingOrder,finishOrder,completeOrder,cart,setCart,customer,setCustomer,orders,lastOrder,dialog,setDialog,notice,setNotice,access,setAccess,items,subtotal,discount,total,coupon,applyCoupon,removeCoupon,change,add,reset,ready};
}
type Model=ReturnType<typeof useModel>;
const Context=createContext<Model|null>(null);
export function StoreProvider({children}:{children:ReactNode}){const model=useModel();return <Context.Provider value={model}>{children}</Context.Provider>;}
export function useStore(){const value=useContext(Context);if(!value)throw new Error('StoreProvider is required');return value;}
