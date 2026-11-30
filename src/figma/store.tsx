// @ts-nocheck
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { products, type Brand } from './products';
import { getCatalog } from '@/lib/catalog.functions';
export type Customer={name:string;whatsapp:string;email:string};
export type DemoOrder={id:string;product:Brand;quantity:number;total:number;payment:string;customer:Customer};
type Dialog={title:string;kind:'support'|'signin'|'policy'|'promo';body?:string}|null;
function useModel(){
 const [cart,setCart]=useState<Partial<Record<Brand,number>>>({canva:1});
 const [customer,setCustomer]=useState<Customer>({name:'',whatsapp:'',email:''});
 const [orders,setOrders]=useState<DemoOrder[]>([]);
 const [lastOrder,setLastOrder]=useState<DemoOrder|null>(null);
 const [dialog,setDialog]=useState<Dialog>(null);
 const [notice,setNotice]=useState('');
 const [ready,setReady]=useState(false);
 const [discount,setDiscount]=useState(0);
 const [access,setAccess]=useState<string[]>([]);
 const [payMethod,setPayMethod]=useState<string|null>(null);
 const [settings,setSettings]=useState({bkash_number:'',nagad_number:'',whatsapp:''});
 const [,setCatalogVersion]=useState(0);
 useEffect(()=>{getCatalog().then(c=>{for(const row of c.products){const p=products.find(x=>x.id===row.slug);if(p){p.name=row.name;p.price=row.price;if(row.tagline)p.description=row.tagline;}}setSettings(c.settings);setCatalogVersion(v=>v+1);}).catch(()=>{});},[]);
 useEffect(()=>{try{const s=JSON.parse(localStorage.getItem('5xtools-desktop-v1')||'null');if(s){const valid:Partial<Record<Brand,number>>={};for(const p of products){const n=s.cart?.[p.id];if(Number.isInteger(n)&&n>0&&n<=20)valid[p.id]=n;}setCart(valid);if(typeof s.customer?.name==='string'&&typeof s.customer?.email==='string'&&typeof s.customer?.whatsapp==='string')setCustomer(s.customer);if(Array.isArray(s.orders))setOrders(s.orders.filter((o:DemoOrder)=>products.some(p=>p.id===o.product)&&typeof o.total==='number'&&typeof o.id==='string'));}}catch{}setReady(true);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('5xtools-desktop-v1',JSON.stringify({cart,customer,orders}));}catch{}},[cart,customer,orders,ready]);
 useEffect(()=>{if(!notice)return;const t=window.setTimeout(()=>setNotice(''),3000);return()=>window.clearTimeout(t);},[notice]);
 const items=products.filter(p=>(cart[p.id]||0)>0).map(product=>({product,quantity:cart[product.id]||1}));
 const subtotal=items.reduce((s,i)=>s+i.product.price*i.quantity,0);const total=Math.round(subtotal*(1-discount));
 function change(id:Brand,delta:number){setCart(old=>{const n={...old};const value=Math.max(0,Math.min(20,(n[id]||0)+delta));if(value)n[id]=value;else delete n[id];return n;});}
 function add(id:Brand){change(id,1);setNotice('Added to your cart.');}
 function reset(){setCart({canva:1});setCustomer({name:'',whatsapp:'',email:''});setDiscount(0);setLastOrder(null);setAccess([]);}
 function purchase(method:string){const first=items[0]||{product:products[1],quantity:1};const o:DemoOrder={id:'TL-1048',product:first.product.id,quantity:first.quantity,total:total||990,payment:method,customer};setLastOrder(o);setCart({});setOrders(old=>[o,...old.filter(x=>x.id!==o.id)]);setNotice('Demo payment completed. No money was charged.');return o;}
 function completeOrder(method:string,ids:string[],total:number){const first=items[0]||{product:products[1],quantity:1};const o:DemoOrder={id:ids[0].slice(0,8).toUpperCase(),fullIds:ids,product:first.product.id,quantity:first.quantity,total,payment:method,customer};setLastOrder(o);setCart({});setOrders(old=>[o,...old]);setNotice('Order placed. We will confirm your payment soon.');return o;}
 return {payMethod,setPayMethod,settings,completeOrder,cart,setCart,customer,setCustomer,orders,lastOrder,dialog,setDialog,notice,setNotice,discount,setDiscount,access,setAccess,items,subtotal,total,change,add,reset,purchase,ready};
}
type Model=ReturnType<typeof useModel>;
const Context=createContext<Model|null>(null);
export function StoreProvider({children}:{children:ReactNode}){const model=useModel();return <Context.Provider value={model}>{children}</Context.Provider>;}
export function useStore(){const value=useContext(Context);if(!value)throw new Error('StoreProvider is required');return value;}
