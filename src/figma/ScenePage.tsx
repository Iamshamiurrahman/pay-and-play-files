// @ts-nocheck
import { withStoreChrome, headerOffset } from '@/figma/header-scene';
import { HOME_COPY } from './home/copy';
import { HomeHero } from './home/HomeHero';
import { PopularProducts } from './home/PopularProducts';
import { ProductGrid, relatedTo } from './home/ProductGrid';
import { FooterSceneText } from '@/components/legal/FooterSceneText';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { Check, Minus, Plus } from 'lucide-react';
import type { DesignNode, DesignScene } from './scene-types';
import { bySlug, money, products, productSlug, type Product } from './products';
import { PayStationChoice } from './PayStationChoice';
import { ProductDescription } from './ProductDescription';
import { ProductBuyPanel } from './ProductBuyPanel';
import { ProductArtwork } from './ProductArtwork';
import { frameToPath } from './screens';
import { useStore } from './store';
import { urlParts } from './Helpers';
import { orderSceneText, downloadReceipt, type OrderView } from './order-display';
const modules=import.meta.glob<DesignScene>('./design/*.json',{eager:true,import:'default'});
const buttonComponents=new Set(['3:190','3:192','3:194','29:96']);
const categoryNames=['AI Builders','AI Assistants','Design & Creative','Entertainment','Productivity'];
const faqAnswers=['After payment, your account details appear in My orders. Sign in with the email you used at checkout to see them anytime.','It depends on the product. The product page says whether you get a ready account or an upgrade on your own account. Ask us on WhatsApp before buying if you are unsure.','Pay with bKash, Nagad, Rocket, Upay or Visa/Mastercard through PayStation’s secure page. Prices are in Bangladeshi Taka.','Message us on WhatsApp with your order number. Never share your card details or bKash/Nagad PIN with anyone.','Read our Return & Refund Policy. Accounts have no warranty unless the product description says so.'];

function xy(s:CSSProperties){const m=String(s.transform||'matrix(1,0,0,1,0,0)').match(/matrix\(([^)]+)\)/);const a=m?m[1].split(',').map(Number):[1,0,0,1,0,0];return a;}
function shift(s:CSSProperties,y:number,x=0){const a=xy(s);a[4]+=x;a[5]+=y;return {...s,transform:`matrix(${a.join(',')})`};}

// Match Figma's intrinsic text widths while keeping every text layer editable.
function FittedText({width,text,children}:{width:number;text:string;children:ReactNode}){
 const ref=useRef<HTMLSpanElement>(null);const [ratio,setRatio]=useState(1);
 useEffect(()=>{let alive=true;const measure=()=>{if(!alive||!ref.current)return;const actual=ref.current.scrollWidth;if(actual)setRatio(Math.max(.8,Math.min(1.2,width/actual)));};void document.fonts.ready.then(()=>requestAnimationFrame(measure));return()=>{alive=false;};},[width,text]);
 return <span ref={ref} style={{position:'absolute',left:0,top:0,display:'block',width:'max-content',transformOrigin:'top left',transform:`scaleX(${ratio})`}}>{children}</span>;
}

export function sceneData(id:string){const v=modules[`./design/${id.replace(':','-')}.json`];if(!v)throw new Error(`Missing Figma screen ${id}`);return withStoreChrome(v);}
import MobileScenePage from './mobile/MobileScenePage';
import { screens as desktopScreens } from './screens';
import { screens as mobileScreens } from './mobile/screens';
const toMobile:Record<string,string>=Object.fromEntries(desktopScreens.map(d=>[d.id,mobileScreens.find(m=>m.path===d.path)?.id]).filter(e=>e[1]));
function useIsMobile(){const [m,setM]=useState(false);useEffect(()=>{const q=window.matchMedia('(max-width: 1199px)');const f=()=>setM(q.matches);f();q.addEventListener('change',f);return()=>q.removeEventListener('change',f);},[]);return m;}
export default function ScenePage({frame,order}:{frame:string;order?:OrderView}){const mobile=useIsMobile(),store=useStore();const safeFrame=store.ready&&!store.items.length&&['19:944','5:996','63:1696','63:1810','63:1924'].includes(frame)?'19:1141':frame;const mf=toMobile[safeFrame];if(mobile&&mf)return <MobileScenePage key={mf} frame={mf} order={order}/>;return <DesktopScenePage key={safeFrame} frame={safeFrame} order={order}/>;}
function DesktopScenePage({frame,order}:{frame:string;order?:OrderView}){
 const original=sceneData(frame),store=useStore(),location=useLocation(),navigate=useNavigate();
 const params=new URL(location.href,'https://5xtools.local').searchParams;
 const query=params.get('q')||'';const category=params.get('category')||'All products';const sort=params.get('sort')||'Featured';
 const [search,setSearch]=useState(query||(frame==='22:400'?'AI':frame==='22:518'?'Something new':''));
 const [tab,setTab]=useState('About this plan');const [descH,setDescH]=useState(0),[buyH,setBuyH]=useState(0);const [faq,setFaq]=useState<number|null>(0);const [homeH,setHomeH]=useState<Record<string,number>>({});const [gridH,setGridH]=useState<Record<string,number>>({});
 const viewport=useRef<HTMLDivElement>(null);const form=useRef<HTMLFormElement>(null);const [scale,setScale]=useState(1);
 const selected=bySlug(location.pathname.split('/').pop()||'canva-pro');
 const cartProduct=store.items[0]?.product||products[1];
 const orderProduct=frame==='27:1644'?products[0]:frame==='27:1690'?products[3]:store.lastOrder?products.find(p=>p.id===store.lastOrder?.product)||products[1]:products[1];
 const active=frame==='5:755'?selected:frame==='19:1477'||frame==='5:1140'?orderProduct:cartProduct;
 useEffect(()=>{setSearch(query||(frame==='22:400'?'AI':frame==='22:518'?'Something new':''));setTab('About this plan');setFaq(0);},[frame,query,original.name]);
 useEffect(()=>{const root=viewport.current;if(frame!=='3:318'||!root||typeof IntersectionObserver==='undefined')return;const ids=['3:390','3:417','3:533','3:552','3:570','3:592','3:629','3:635'];const els=ids.map(id=>root.querySelector(`[data-node-id="${id}"]`)).filter(Boolean) as HTMLElement[];els.forEach(e=>e.classList.add('reveal'));const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});els.forEach(e=>io.observe(e));return()=>io.disconnect();},[frame]);
 useEffect(()=>{const el=viewport.current;if(!el)return;const resize=()=>setScale(Math.min(1,el.clientWidth/1440));resize();const observer=new ResizeObserver(resize);observer.observe(el);return()=>observer.disconnect();},[]);
 const graph=useMemo(()=>{const byId=new Map(original.nodes.map(n=>[n.id,n]));const children=new Map<string,DesignNode[]>();for(const n of original.nodes){if(n.parent){const a=children.get(n.parent)||[];a.push(n);children.set(n.parent,a);}}for(const a of children.values())a.sort((x,y)=>(x.order??0)-(y.order??0));const cache=new Map<string,string>();const text=(n:DesignNode):string=>{if(cache.has(n.id))return cache.get(n.id)!;const s=n.text??(children.get(n.id)||[]).map(text).join(' ').replace(/\s+/g,' ').trim();cache.set(n.id,s);return s;};return {byId,children,text};},[original]);
 function ancestors(n:DesignNode){const out:DesignNode[]=[];let p=n.parent?graph.byId.get(n.parent):undefined;while(p){out.push(p);p=p.parent?graph.byId.get(p.parent):undefined;}return out;}
 function nativeProduct(n:DesignNode){const label=graph.text(n);return products.find(p=>n.name.includes(p.name)||label.includes(p.name));}
 function go(to:string){void navigate(urlParts(to));}
 function catalog(categoryValue:string){go('/shop'+(categoryValue==='All products'?'':'?category='+encodeURIComponent(categoryValue)));}
 function doSearch(){const term=search.trim();const found=products.some(p=>(p.name+' '+p.category+' '+p.description).toLowerCase().includes(term.toLowerCase()));go((found?'/search':'/search/empty')+'?q='+encodeURIComponent(term));}
 function payment(){if(frame==='5:996'&&form.current&&!form.current.reportValidity())return;go('/checkout/payment/bkash');}
 function copyDetails(){const n=original.nodes.find(n=>n.text?.startsWith('Email:'));const value=n?displayText(n):'';navigator.clipboard.writeText(value).then(()=>store.setNotice('Account details copied.')).catch(()=>store.setNotice('Select the account text and copy it manually.'));}
 function receipt(){if(order)downloadReceipt(order);else store.setNotice('Open a verified order before downloading its receipt.');}
 function help(title='Talk to our team'){void title;store.setSupportOpen(true);}
 const cartItems=store.items.length?store.items:[{product:products[1],quantity:1}];
 const heroExtra=frame==='5:755'&&buyH?Math.max(0,buyH+16+48-652):0;const descExtra=(frame==='5:755'&&descH?descH-587:0)+heroExtra;const cartRow=graph.byId.get('19:977');const cartExtra=frame==='19:944'?Math.max(0,cartItems.length-1)*(Number(cartRow?.style.height||166)+24):0;
 const H=headerOffset(original);
 // Home page: the design's hero, brand strip and product grid are replaced by live sections; content below moves with their height.
 const homeParts:Record<string,number|undefined>=frame==='3:318'?{'3:351':homeH['3:351'],'3:390':0,'3:417':homeH['3:417']}:{};
 const homeShifts=Object.entries(homeParts).filter(([,h])=>h!==undefined).map(([id,h])=>{const node=graph.byId.get(id);return node?{y:xy(node.style)[5],d:h!-Number(node.style.height)}:null;}).filter(Boolean) as {y:number,d:number}[];
 const homeExtra=homeShifts.reduce((a,s)=>a+s.d,0);
 const cartAncestors=new Set(cartRow?ancestors(cartRow).map(n=>n.id):[]);

 function displayText(n:DesignNode,product?:Product,amount=1){
  let t=n.text||'';if(HOME_COPY[t])t=HOME_COPY[t];t=t.replace(/^(Pay ৳ 990) with (bKash|Nagad|Cards)$/,'$1 securely');if(t==='Choose one method to pay ৳ 990.')t='Pay ৳ 990 securely with PayStation.';if(t.startsWith('You’ll continue to '))return store.settings.gateway_enabled?'You’ll continue to PayStation’s secure page to complete payment.':'Online payment is not available right now.';if(t==='Card payment coming soon'&&store.settings.gateway_enabled)return 'Visa & Mastercard via PayStation';if(order&&['19:1477','5:1140'].includes(frame))return orderSceneText(t,order);const a=ancestors(n);const card=a.find(p=>p.component==='3:247');if(card){if(product){if(n.id.endsWith(';3:250'))return product.category;if(n.id.endsWith(';3:258'))return product.name;if(n.id.endsWith(';3:259'))return product.description;if(n.id.endsWith(';3:261'))return product.access;if(n.id.endsWith(';3:266'))return money(product.price);}return t;}
  if(product&&a.some(p=>p.id==='19:977')){if(n.id.endsWith(';18:435'))return product.name;if(n.id.endsWith(';18:436'))return product.access;if(n.id.endsWith(';18:439'))return money(product.price*amount);if(n.id.endsWith(';18:426'))return String(amount);}
  if(frame==='19:944'){if(n.id==='19:1025')return store.coupon?`Coupon ${store.coupon.code} · change`:'Add a coupon code';if(store.discount>0&&n.id==='19:1018')return `Coupon ${store.coupon.code}`;if(store.discount>0&&n.id==='19:1019')return '− '+money(store.discount);if(t==='1 item in your cart')return `${store.items.reduce((s,i)=>s+i.quantity,0)||1} item${store.items.reduce((s,i)=>s+i.quantity,0)>1?'s':''} in your cart`;if(t==='৳ 990')return money(n.id==='19:1023'?store.total||990:store.subtotal||990);}
  if(['5:996','63:1696','63:1810','63:1924'].includes(frame)){if(['63:1772','63:2080','63:1886','63:2000'].includes(n.id))return money(store.subtotal||990);if(store.discount>0&&['63:1774','63:2082','63:1888','63:2002'].includes(n.id))return `Coupon ${store.coupon.code}`;if(store.discount>0&&['63:1775','63:2083','63:1889','63:2003'].includes(n.id))return '− '+money(store.discount);if(t==='Canva Pro')t=active.name+(store.items.length>1?' +'+(store.items.length-1)+' more':'');if(t==='Account access')t=active.access;t=t.replaceAll('৳ 990',money(store.total||990));if(t.startsWith('Your name\n')&&store.customer.email)t=`${store.customer.name}\n${store.customer.whatsapp}\n${store.customer.email}`;}
  if(frame==='5:755'&&!a.some(p=>p.id==='5:863')){if(t==='Canva Pro')t=selected.name;if(t==='CANVA PRO')t=selected.name.toUpperCase();if(selected.id!=='canva')t=t.replaceAll('Canva Pro',selected.name).replace('A bigger canvas\nfor your ideas.',selected.name+'\nfor your everyday.');t=t.replaceAll('৳ 990',money(selected.price));}
  if((frame==='19:1477'||frame==='5:1140')&&store.lastOrder){t=t.replaceAll('Canva Pro',active.name).replaceAll('৳ 990',money(store.lastOrder.total));if(t.includes('login details'))t=`Your ${active.name} login details
appear here after your
payment is verified.`;}
  if(n.name==='Sort label'||t==='Sort by: Featured')t='Sort by: '+(sort==='Featured'?sort:sort==='Price: low to high'?'Price ↑':'Price ↓');
  if(frame==='5:440'&&n.id==='5:522'&&dynamicGrid)t=filteredCards.length+' products';
  if(frame==='22:400'&&n.id==='22:438'&&dynamicSearch)t=searchResults.length+' result'+(searchResults.length===1?'':'s')+' for “'+query+'”';
  return t;
 }
 type Action={label:string;to?:string;run?:()=>void;role?:'radio'|'checkbox';checked?:boolean};
 function action(n:DesignNode,contextProduct?:Product):Action|null{
  const text=graph.text(n).trim();const a=ancestors(n);const inHeader=a.some(p=>p.name==='Navigation / Desktop');const isCard=n.component==='3:247';
  if(isCard){const p=contextProduct||nativeProduct(n);return p?{label:`View ${p.name}`,to:'/product/'+productSlug(p)}:null;}
  if(n.component==='5:434'||n.name==='All products selected'||(n.component==='3:243'&&categoryNames.some(c=>text===c))){const c=categoryNames.find(c=>text.startsWith(c))||'All products';return {label:c,run:()=>catalog(c)};}
  if(n.name.startsWith('Checkbox /')){const label=text||n.name.slice(11);return {label,role:'checkbox',checked:store.access.includes(label),run:()=>store.setAccess(old=>old.includes(label)?old.filter(x=>x!==label):[...old,label])};}
  if(n.type==='INSTANCE'&&['63:1696','63:1810','63:1924'].includes(frame)&&['bKash','Nagad','Cards'].includes(text))return {label:text,role:'radio',checked:location.pathname.endsWith(text==='bKash'?'bkash':text.toLowerCase()),to:'/checkout/payment/'+(text==='bKash'?'bkash':text.toLowerCase())};
  if(n.asset&&n.name==='Icon / search'&&inHeader)return {label:'Search products',to:'/search?q=AI'};
  if(n.asset&&n.name==='Icon / shopping-bag'&&inHeader)return {label:'View cart',to:store.items.length?'/cart':'/cart/empty'};
  if(n.asset&&n.name==='Icon / minus'&&a.some(p=>p.name==='FAQ / Open'))return {label:'Collapse question',run:()=>setFaq(null)};
  if(n.asset&&a.some(p=>p.name==='Control / Quantity')){const p=contextProduct||cartProduct;if(n.name==='Icon / plus')return {label:`Increase ${p.name} quantity`,run:()=>store.change(p.id,1)};if(n.name==='Icon / minus')return {label:`Decrease ${p.name} quantity`,run:()=>{if((store.cart[p.id]||0)<=1&&store.items.length<=1){store.setCart({});go('/cart/empty');}else store.change(p.id,-1);}};}
  if(n.id==='19:1024'||n.id==='19:1026')return {label:store.coupon?'Change coupon code':'Add a coupon code',run:()=>store.setDialog({title:'Promo code',kind:'promo'})};
  const eligible=n.type==='TEXT'||buttonComponents.has(n.component||'')||n.name.startsWith('Action /')||n.component==='29:96'||n.component==='3:275';if(!eligible){if(n.links?.[0]&&frameToPath[n.links[0]])return {label:text||n.name,to:frameToPath[n.links[0]]};return null;}
  const base=text.replace(/\s+/g,' ');
  if(base==='Add to cart')return {label:base,run:()=>{store.add(active.id);go('/cart');}};
  if(base==='Buy now')return {label:base,run:()=>{store.setCart({[active.id]:1});go('/checkout');}};
  if(base==='Remove'){const p=contextProduct||cartProduct;return {label:'Remove '+p.name,run:()=>{store.setCart(old=>{const x={...old};delete x[p.id];return x;});go(store.items.length>1?'/cart':'/cart/empty');}};}
  if(base==='Continue to payment'||base==='02 Payment')return {label:base,run:payment};
  if(base==='Continue to checkout')return {label:base,to:'/checkout'};
  if(base.startsWith('Pay ৳'))return {label:base,run:()=>store.setPayMethod(location.pathname.endsWith('nagad')?'Nagad':location.pathname.endsWith('cards')?'Cards':'bKash')};
  if(base==='Search')return {label:base,run:doSearch};
  if(base==='Copy details')return {label:'View delivery',to:'/account/orders'};
  if(base==='Download receipt')return {label:base,run:receipt};
  if(base==='Sign in')return {label:base,to:'/sign-in'};
  if(['My account','My orders','Order history'].includes(base))return {label:base,to:'/account/orders'};
  if(['Home','5xtools'].includes(base))return {label:base,to:'/'};
  if(['Shop','Shop all','All products','Explore the store','Explore our digital essentials','View all products','Explore all tools','Keep exploring','Browse all products','Back to shop'].includes(base))return {label:base,to:'/shop'};
  if(categoryNames.includes(base))return {label:base,to:'/shop?category='+encodeURIComponent(base)};
  if(base==='Explore creative tools')return {label:base,to:'/shop?category=Design%20%26%20Creative'};
  if(base==='Explore entertainment')return {label:base,to:'/shop?category=Entertainment'};
  if(['View order details','View account details','Back to order details'].includes(base))return {label:base,to:order?'/orders/'+order.id:'/account/orders'};
  if(['Back to your details','Edit','01 Your details'].includes(base))return {label:base,to:'/checkout'};
  if(base==='Return to checkout')return {label:base,to:'/checkout/payment/bkash'};
  if(base==='View cart')return {label:base,to:'/cart'};
  if(base==='How it works')return {label:base,to:'/#how-it-works'};
  if(base==='FAQs')return {label:base,to:'/#faq'};
  if(['About this plan','Activation & delivery','Support & refunds'].includes(base))return {label:base,run:()=>setTab(base)};
  if(base==='Privacy policy Terms of service Refund policy')return {label:'Privacy, terms and refund policy',run:()=>store.setDialog({title:'Store policies',kind:'policy'})};
  if(/^(Talk to our team|Ask our team|Contact support|Request a product|Get help with this order|Get activation help|Need a hand)/.test(base))return {label:base,run:()=>help(base)};
  if(n.component==='3:275'||(n.type==='TEXT'&&original.nodes.some(x=>x.id==='3:605')&&base.endsWith('?'))){const questions=['How will I receive my subscription?','Will this work with my existing account?','Which payment methods can I use?','What if I need help with activation?','Where can I check the refund terms?'];const i=questions.indexOf(base);if(i>=0)return {label:base,run:()=>setFaq(faq===i?null:i)};}
  if(n.links?.[0]&&frameToPath[n.links[0]])return {label:base||n.name,to:frameToPath[n.links[0]]};
  return null;
 }
 const sourceCards=original.nodes.filter(n=>n.component==='3:247');
 const matchesAccess=(p:Product,filter:string)=>{const value=p.access.toLowerCase();if(filter.toLowerCase().includes('workspace'))return /workspace|full seat/.test(value);if(filter.toLowerCase().includes('personal'))return value==='account access';return filter.toLowerCase().includes(value.replace(' plan','').replace(' seat',''));};
 const filteredCards=sourceCards.filter(n=>{const p=nativeProduct(n);return p&&(category==='All products'||p.category===category)&&(!search||frame!=='5:440'||(p.name+' '+p.description+' '+p.category).toLowerCase().includes(search.toLowerCase()))&&(!store.access.length||store.access.some(s=>matchesAccess(p,s)));});
 if(sort==='Price: low to high')filteredCards.sort((a,b)=>nativeProduct(a)!.price-nativeProduct(b)!.price);if(sort==='Price: high to low')filteredCards.sort((a,b)=>nativeProduct(b)!.price-nativeProduct(a)!.price);
 const dynamicGrid=frame==='5:440'&&(category!=='All products'||!!search||sort!=='Featured'||store.access.length>0);
 const cardIndex=new Map(filteredCards.map((n,i)=>[n.id,i]));const firstRow=graph.byId.get('5:527');
 const dynamicSearch=frame==='22:400'&&query.toLowerCase()!=='ai';
 const searchResults=products.filter(p=>(p.name+' '+p.category+' '+p.description).toLowerCase().includes(query.toLowerCase()));
 const searchRow=sourceCards[0]?graph.byId.get(sourceCards[0].parent!):undefined;
 const searchExtra=0;
 const searchAncestors=new Set(searchRow?ancestors(searchRow).map(n=>n.id):[]);
 // The store's product cards replace the design's card rows on shop, search, cart and product pages.
 const shopList=products.filter(p=>(category==='All products'||p.category===category)&&(!search||(p.name+' '+p.description+' '+p.category).toLowerCase().includes(search.toLowerCase()))&&(!store.access.length||store.access.some(f=>matchesAccess(p,f))));
 if(sort==='Price: low to high')shopList.sort((a,b)=>a.price-b.price);if(sort==='Price: high to low')shopList.sort((a,b)=>b.price-a.price);
 const recommended=[...products.filter(p=>!store.items.some(i=>i.product.id===p.id))].sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)).slice(0,4);
 const gridRegions:Record<string,{list:Product[],columns:number,width?:number,header?:ReactNode,empty?:ReactNode}>=frame==='5:440'?{'5:520':{list:shopList,columns:4,header:<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24,fontSize:15,color:'#71736a'}}><span>{shopList.length} product{shopList.length===1?'':'s'}</span><label style={{display:'inline-flex',alignItems:'center',gap:8}}>Sort by<select className="store-pill" style={{height:36}} value={sort} onChange={e=>go('/shop?'+new URLSearchParams({...(category!=='All products'?{category}:{}),sort:e.target.value}).toString())}><option>Featured</option><option>Price: low to high</option><option>Price: high to low</option></select></label></div>,empty:<div style={{padding:'48px 0',fontSize:20,color:'#71736a'}}>No matching products. Try another filter.</div>}}
  :frame==='22:400'?{'22:440':{list:searchResults,columns:5,width:1248,empty:<div style={{padding:'24px 0',fontSize:18,color:'#71736a'}}>No products match this search.</div>}}
  :frame==='19:944'?{'19:1039':{list:recommended,columns:4,width:1248}}:frame==='19:1141'?{'19:1183':{list:recommended,columns:4,width:1248}}
  :frame==='5:755'?{'5:868':{list:relatedTo(selected,products,4),columns:4}}:{};
 // Grow each replaced region by its measured height: ancestors grow, and everything below it moves down.
 const gridHeight=new Map<string,number>(),gridY=new Map<string,number>();
 for(const id of Object.keys(gridRegions)){const h=gridH[id];let node=graph.byId.get(id);if(!h||!node)continue;const d=h-Number(node.style.height);if(!d)continue;while(node?.parent){const parent=graph.byId.get(node.parent);if(!parent)break;const y0=xy(node.style)[5];for(const sib of graph.children.get(parent.id)||[])if(sib.id!==node.id&&xy(sib.style)[5]>y0+0.5)gridY.set(sib.id,(gridY.get(sib.id)||0)+d);gridHeight.set(parent.id,(gridHeight.get(parent.id)||0)+d);node=parent;}}
 const gridExtra=gridHeight.get(frame)||0;
 const rootStyle:CSSProperties={...graph.byId.get(frame)?.style,position:'relative',transform:'none',height:original.height+cartExtra+searchExtra+descExtra+homeExtra+gridExtra,margin:0};

 const faqList=original.nodes.find(n=>(graph.children.get(n.id)||[]).filter(c=>c.component==='3:275').length>=3);
 function renderNode(n:DesignNode,interactiveParent=false,contextProduct?:Product,amount=1,override?:CSSProperties,skipCart=false):ReactNode{
  if(n.name==='Payment options'&&!override)return <PayStationChoice key={n.id} style={n.style}/>;
  if(frame==='3:318'&&n.id==='3:392'&&!override){const kids=graph.children.get(n.id)||[];return <div key={n.id} data-node-id={n.id} className="brand-marquee" style={{...n.style,overflow:'hidden',maskImage:'linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)'}}><div className="brand-track">{[0,1,2].map(k=><span key={k} style={{position:'absolute',left:k*1423,top:0}}>{kids.map(c=>renderNode(c))}</span>)}</div></div>;}
  if(false&&dynamicSearch&&searchRow&&n.id===searchRow.id)return <div key={n.id} style={{...n.style,height:381+searchExtra,overflow:'visible'}}>{searchResults.map((p,i)=><span key={p.id}>{renderNode(sourceCards[0],false,p,1,{...sourceCards[0].style,transform:`matrix(1,0,0,1,${i%4*318},${Math.floor(i/4)*405})`})}</span>)}</div>;
  if(frame==='19:944'&&n.id==='19:977'&&!skipCart)return cartItems.map((item,i)=><span key={item.product.id}>{renderNode(n,false,item.product,item.quantity,shift(n.style,i*(Number(n.style.height)+24)),true)}</span>);
  if(dynamicGrid&&n.name.startsWith('Results row')&&n.id!=='5:527')return null;
  if(dynamicGrid&&n.id==='5:527')return <div key={n.id} style={{...n.style,height:Math.max(381,Math.ceil(filteredCards.length/3)*405-24),overflow:'visible'}}>{filteredCards.length?filteredCards.map((card,i)=>renderNode(card,false,undefined,1,{...card.style,transform:`matrix(1,0,0,1,${i%3*336},${Math.floor(i/3)*405})`})):<div style={{padding:40,fontSize:24}}>No matching products. Try another filter.</div>}</div>;
  if(dynamicGrid&&n.component==='3:247'&&!cardIndex.has(n.id))return null;
  let style:CSSProperties={...n.style,...override};
  if(gridHeight.has(n.id)&&n.id!==frame)style.height=Number(style.height)+gridHeight.get(n.id)!;
  if(gridY.has(n.id))style=shift(style,gridY.get(n.id)!);
  if(gridRegions[n.id]){const g=gridRegions[n.id];return <ProductGrid key={n.id} style={{...style,width:g.width??style.width}} list={g.list} columns={g.columns} header={g.header} empty={g.empty} onHeight={h=>setGridH(o=>o[n.id]===h?o:{...o,[n.id]:h})}/>;}
  if(n.id===frame)style=rootStyle;
  if(n.component==='5:434'){const selectedCategory=categoryNames.find(c=>graph.text(n).startsWith(c));style.backgroundColor=category===selectedCategory?'#F3EFE5':'transparent';}
  if(n.name==='All products selected'&&category!=='All products')style.backgroundColor='transparent';
  if(n.type==='TEXT'){const parentCategory=ancestors(n).find(a=>a.component==='5:434');if(parentCategory&&graph.text(parentCategory).startsWith(category))style.color='var(--brand)';if(category!=='All products'&&ancestors(n).some(a=>a.name==='All products selected'))style.color='#242521';}
  if(searchExtra){if(searchAncestors.has(n.id)&&n.id!==frame)style.height=Number(style.height)+searchExtra;if(n.parent===frame&&n.name==='Footer / Desktop')style=shift(style,searchExtra);}
  if(n.name.startsWith('Business footer / ')||n.name.startsWith('Store header / '))return <FooterSceneText key={n.id} node={n} style={style}/>;
  if(contextProduct&&n.name==='Product artwork')style.backgroundColor=contextProduct.background;
  if(contextProduct&&n.name==='Category badge')style.width=Math.max(Number(style.width),24+contextProduct.category.length*6.3);
  if(frame==='3:318'&&n.parent===frame){const y0=xy(n.style)[5];const d=homeShifts.reduce((a,s)=>a+(y0>s.y+0.5?s.d:0),0);if(d)style=shift(style,d);}
  if(frame==='3:318'&&n.id==='3:390')return null;
  // Coupon discount replaces the design's narrow "৳ 0" fee value: widen it leftwards, keep the right edge.
  if(store.discount>0&&n.id==='19:1019')Object.assign(style,{width:150,transform:'matrix(1,0,0,1,234,0)',textAlign:'right',color:'#1f6b3b'});
  if(frame==='3:318'&&n.id==='3:351')return <HomeHero key={n.id} style={style} onHeight={h=>setHomeH(o=>o['3:351']===h?o:{...o,'3:351':h})}/>;
  if(frame==='3:318'&&n.id==='3:417')return <PopularProducts key={n.id} style={style} onHeight={h=>setHomeH(o=>o['3:417']===h?o:{...o,'3:417':h})}/>;
  if(heroExtra&&n.id==='5:788')style.height=652+heroExtra;
  if(heroExtra&&n.parent===frame&&xy(n.style)[5]>185+H&&xy(n.style)[5]<=837+H)style=shift(style,heroExtra);
  if(descExtra&&n.parent===frame&&xy(n.style)[5]>837+H)style=shift(style,descExtra);
  if(frame==='5:755'&&n.id==='5:789')return <ProductArtwork key={n.id} product={selected} style={style}/>;
  if(frame==='5:755'&&n.id==='5:798')return <ProductBuyPanel key={n.id} product={selected} style={style} onHeight={setBuyH} onAdd={()=>{store.add(selected.id);go('/cart');}} onBuy={()=>{store.setCart({[selected.id]:1});go('/checkout');}}/>;
  if(frame==='5:755'&&n.id==='5:830')return <ProductDescription key={n.id} product={selected} style={style} onHeight={setDescH}/>;
  if(cartExtra){if(cartAncestors.has(n.id)&&n.id!==frame)style.height=Number(style.height)+cartExtra;if(n.id==='19:1010')style=shift(style,cartExtra);if(n.parent===frame&&xy(n.style)[5]>100+H&&n.name!=='Cart introduction')style=shift(style,cartExtra);}
  if(dynamicGrid&&n.component==='3:247'&&firstRow&&!override){const i=cardIndex.get(n.id)!;const parent=graph.byId.get(n.parent!)!;const firstY=xy(firstRow.style)[5];style=shift({...style,transform:'matrix(1,0,0,1,0,0)'},firstY+Math.floor(i/3)*405-xy(parent.style)[5],(i%3)*336);}
  const label=displayText(n,contextProduct,amount);
  if(order){
   if(n.name==='Item'||n.name==='Activation header')style.width=360;
   if(n.name==='Plan')style.width=260;
   if(n.name==='Ready status')style.width=170;
   if(n.name==='Status / Ready to activate')style.width=150;
   if(n.type==='TEXT'&&['Canva Pro','Ready to use','READY TO USE'].includes(n.text||'')){style.width=n.text==='Canva Pro'?260:140;style.whiteSpace='nowrap';}
   if(n.type==='TEXT'&&(n.text==='৳ 990'||n.text==='Payment received'))Object.assign(style,{left:'auto',right:0,transform:'none',width:'max-content',whiteSpace:'nowrap'});
  }
  if(n.type==='TEXT'&&['About this plan','Activation & delivery','Support & refunds'].includes(n.text||''))style.color=tab===n.text?'var(--brand)':'#71736A';
  if(frame==='5:755'&&tab!=='About this plan'&&n.id==='5:838')return <h2 key={n.id} data-node-id={n.id} style={style}>{tab==='Activation & delivery'?'Your account, ready to use.':'A little help when you need it.'}</h2>;
  if(frame==='5:755'&&tab!=='About this plan'&&n.id==='5:839')return <p key={n.id} data-node-id={n.id} style={style}>{tab==='Activation & delivery'?'After payment, open My orders and copy your login information.\nUse the supplied login website to access your purchased account.':'Keep your order number ready when contacting our team.\nReview the product refund terms before completing your purchase.'}</p>;
  if(faqList&&n.id===faqList.id&&faq!==0){const questions=['How will I receive my subscription?','Will this work with my existing account?','Which payment methods can I use?','What if I need help with activation?','Where can I check the refund terms?'];return <div key={n.id} style={{...style,overflow:'visible'}}>{questions.map((q,i)=><div className="live-faq-row" key={q}><button type="button" aria-expanded={faq===i} onClick={()=>setFaq(faq===i?null:i)}>{q}{faq===i?<Minus size={20}/>:<Plus size={20}/>}</button>{faq===i&&<p>{faqAnswers[i]}</p>}</div>)}</div>;}
  let inputKey:'name'|'whatsapp'|'email'|undefined;
  if(n.text==='Your full name')inputKey='name';if(n.text==='+880 17XX XXX XXX')inputKey='whatsapp';if(n.text==='you@example.com')inputKey='email';
  if(inputKey){const key=inputKey;const parent=graph.byId.get(n.parent!);const x=xy(n.style)[4];return <input key={n.id} data-node-id={n.id} aria-label={key==='name'?'Full name':key==='whatsapp'?'WhatsApp number':'Email address'} style={{...style,width:Number(parent?.style.width||654)-x-17,height:25,color:store.customer[key]?'#242521':style.color}} className="native-input" required type={key==='email'?'email':key==='whatsapp'?'tel':'text'} autoComplete={key==='name'?'name':key==='email'?'email':'tel'} minLength={key==='name'?2:undefined} pattern={key==='whatsapp'?'(?:\\+?8801|01)[3-9][0-9]{8}':key==='name'?'.*\\S.*':undefined} placeholder={n.text} value={store.customer[key]} onChange={e=>store.setCustomer(old=>({...old,[key]:e.target.value}))}/>;}
  const searchInput=n.type==='TEXT'&&(n.id==='22:434'||n.id==='22:552'||/^Search tools/.test(n.text||''));
  if(searchInput){const parent=graph.byId.get(n.parent!);return <input key={n.id} data-node-id={n.id} aria-label="Search the collection" className="native-input" style={{...style,width:Math.max(Number(style.width),Number(parent?.style.width||300)-xy(n.style)[4]-18)}} type="search" placeholder={n.text?.startsWith('Search tools')?n.text:undefined} value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();doSearch();}}}/>;}
  const sourceChildren=graph.children.get(n.id)||[];
  let content:ReactNode=n.asset?<img draggable={false} alt="" aria-hidden="true" src={original.assetRoot+n.asset} style={{display:'block',width:'100%',height:'100%'}}/>:n.type==='TEXT'?(n.runs&&n.runs.length>1&&label===n.text?n.runs.map((r,i)=><span key={i} style={r.style}>{r.text}</span>):label):sourceChildren.map(c=>renderNode(c,interactiveParent||!!action(n,contextProduct),contextProduct,amount));
  if(n.asset&&contextProduct&&ancestors(n).some(p=>p.id==='19:977'||p.component==='3:247')&&['3:174','3:177','3:171','3:183','3:186','3:189','3:180'].includes(n.component||''))content=<img alt="" src={'/brands/'+contextProduct.id+'.svg'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>;
  if(n.asset&&frame==='5:755'&&selected.id!=='canva'&&n.component==='3:174'&&ancestors(n).some(p=>p.id==='5:788'))content=<img alt="" src={'/brands/'+selected.id+'.svg'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>;
  if(order&&n.asset&&n.component==='3:174'){const brand=products.find(p=>order.product_name.startsWith(p.name));if(brand)content=<img alt="" src={'/brands/'+brand.id+'.svg'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>;}
  if(n.type==='TEXT'&&n.style.whiteSpace==='pre'&&label===n.text)content=<FittedText width={Number(n.style.width)} text={label}>{content}</FittedText>;
  const anchor=n.name==='How it works'?'how-it-works':n.name==='Questions and answers'?'faq':undefined;
  const props={'data-node-id':n.id,id:anchor,style,className:n.type==='TEXT'?'native-text':'native-box'};
  if(n.name==='Sort control')return <div key={n.id} {...props}>{content}<select aria-label="Sort products" className="native-select-overlay" value={sort} onChange={e=>go('/shop?'+new URLSearchParams({category,sort:e.target.value}).toString())}><option>Featured</option><option>Price: low to high</option><option>Price: high to low</option></select></div>;
  const act=interactiveParent?null:action(n,contextProduct);
  if(act?.to)return <Link key={n.id} {...props} className="native-action" {...urlParts(act.to)} aria-label={act.label} role={act.role} aria-checked={act.role?act.checked:undefined}>{content}</Link>;
  if(act?.run)return <button key={n.id} {...props} type="button" className="native-action" aria-label={act.label} role={act.role} aria-checked={act.role?act.checked:undefined} onClick={act.run}>{content}{act.role==='checkbox'&&act.checked&&<Check size={14} style={{position:'absolute',left:0,top:0}}/>}</button>;
  if(n.type==='TEXT'){const primary=frame==='5:755'?'5:800':original.nodes.find(x=>x.type==='TEXT'&&Number(x.style.fontSize)>=40)?.id;const tag=n.id===primary?'h1':Number(style.fontSize)>=30?'h2':'span';if(tag==='h1')return <h1 key={n.id} {...props}>{content}</h1>;if(tag==='h2')return <h2 key={n.id} {...props}>{content}</h2>;return <span key={n.id} {...props}>{content}</span>;}
  return <div key={n.id} {...props}>{content}</div>;
 }
 return <main className="design-viewport" ref={viewport} data-screen={frame} style={{height:(original.height+cartExtra+searchExtra+descExtra+homeExtra+gridExtra)*scale}}><form ref={form} className="design-canvas" noValidate={false} style={{width:1440,height:original.height+cartExtra+searchExtra+descExtra+homeExtra+gridExtra,transform:`scale(${scale})`}} onSubmit={e=>{e.preventDefault();payment();}}>{renderNode(graph.byId.get(frame)!)}</form></main>;
}
