// @ts-nocheck
import { withStoreChrome } from '@/figma/header-scene';
import { HomeHero } from '../home/HomeHero';
import { HOME_COPY } from '../home/copy';
import { PopularProducts } from '../home/PopularProducts';
import { ProductGrid } from '../home/ProductGrid';
import { FooterSceneText } from '@/components/legal/FooterSceneText';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { Minus } from 'lucide-react';
import type { DesignNode, DesignScene } from '../scene-types';
import { bySlug, money, products, productSlug, type Product } from '../products';
import { PayStationChoice } from '../PayStationChoice';
import { ProductDescription } from '../ProductDescription';
import { ProductBuyPanel } from '../ProductBuyPanel';
import { ProductArtwork } from '../ProductArtwork';
import { frameToPath } from './screens';
import { useStore } from '../store';
import { urlParts } from '../Helpers';
import { orderSceneText, downloadReceipt, type OrderView } from '../order-display';
const modules=import.meta.glob<DesignScene>('./design/*.json',{eager:true,import:'default'});
const buttonComponents=new Set(['3:190','3:192','3:194','29:96']);
const categoryNames=['AI Builders','AI Assistants','Design & Creative','Entertainment','Productivity'];
const faqAnswers=['After payment, your account details appear in My orders. Sign in with your checkout email to see them anytime.','It depends on the product. The product page says what you get. Ask us on WhatsApp before buying if unsure.','Pay with bKash, Nagad, Rocket, Upay or card through PayStation. Prices are in Bangladeshi Taka.','Message us on WhatsApp with your order number. Never share your card details or bKash/Nagad PIN.'];
function matrix(s:CSSProperties){const m=String(s.transform||'matrix(1,0,0,1,0,0)').match(/matrix\(([^)]+)\)/);return m?m[1].split(',').map(Number):[1,0,0,1,0,0];}
function shift(s:CSSProperties,y:number){const a=matrix(s);a[5]+=y;return {...s,transform:`matrix(${a.join(',')})`};}
function FittedText({width,text,children}:{width:number;text:string;children:ReactNode}){
 const ref=useRef<HTMLSpanElement>(null);const [ratio,setRatio]=useState(1);
 useEffect(()=>{let alive=true;void document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(alive&&ref.current?.scrollWidth)setRatio(Math.max(.8,Math.min(1.2,width/ref.current.scrollWidth)));}));return()=>{alive=false;};},[width,text]);
 return <span ref={ref} style={{position:'absolute',left:0,top:0,display:'block',width:'max-content',transformOrigin:'top left',transform:`scaleX(${ratio})`}}>{children}</span>;
}
export function sceneData(id:string){const v=modules[`./design/${id.replace(':','-')}.json`];if(!v)throw new Error(`Missing mobile Figma frame ${id}`);return withStoreChrome(v);}
export default function MobileScenePage({frame,order}:{frame:string;order?:OrderView}){
 const original=sceneData(frame),store=useStore(),location=useLocation(),navigate=useNavigate();
 const params=new URL(location.href,'https://5xtools.local').searchParams;
 const query=params.get('q')||'',category=params.get('category')||'All products';
 const [descH,setDescH]=useState(0),[buyH,setBuyH]=useState(0);const [homeH,setHomeH]=useState<Record<string,number>>({});const [gridH,setGridH]=useState<Record<string,number>>({});
 const [search,setSearch]=useState(query||(frame==='22:726'?'AI':frame==='22:815'?'Something new':''));
 const [faq,setFaq]=useState<string|null>(null);const viewport=useRef<HTMLDivElement>(null),form=useRef<HTMLFormElement>(null);const [scale,setScale]=useState(1);
 const selected=bySlug(location.pathname.split('/').pop()||'canva-pro');
 const orderId=frame==='28:880'?'TL-1049':frame==='28:935'?'TL-1050':'TL-1048';
 const savedOrder=store.orders.find(o=>o.id===orderId);
 const orderProduct=frame==='28:880'?products[0]:frame==='28:935'?products[3]:savedOrder?products.find(p=>p.id===savedOrder.product)||products[1]:products[1];
 const cartProduct=store.items[0]?.product||products[1];
 const isOrder=['19:2256','19:2440','28:880','28:935'].includes(frame),isPayment=['64:887','64:971','64:1055'].includes(frame),isCheckout=isPayment||frame==='19:2165';
 const active=frame==='19:1798'?selected:isOrder?orderProduct:cartProduct;
 useEffect(()=>{setSearch(query||(frame==='22:726'?'AI':frame==='22:815'?'Something new':''));setFaq(null);},[frame,query,original.name]);
 useEffect(()=>{const el=viewport.current;if(!el)return;const resize=()=>setScale(Math.min(1.5,el.clientWidth/390));resize();const observer=new ResizeObserver(resize);observer.observe(el);return()=>observer.disconnect();},[]);
 const graph=useMemo(()=>{const byId=new Map(original.nodes.map(n=>[n.id,n]));const children=new Map<string,DesignNode[]>();for(const n of original.nodes){if(n.parent){const a=children.get(n.parent)||[];a.push(n);children.set(n.parent,a);}}for(const a of children.values())a.sort((x,y)=>(x.order??0)-(y.order??0));const cache=new Map<string,string>();const text=(n:DesignNode):string=>{if(cache.has(n.id))return cache.get(n.id)!;const s=n.text??(children.get(n.id)||[]).map(text).join(' ').replace(/\s+/g,' ').trim();cache.set(n.id,s);return s;};return {byId,children,text};},[original]);
 function ancestors(n:DesignNode){const out:DesignNode[]=[];let p=n.parent?graph.byId.get(n.parent):undefined;while(p){out.push(p);p=p.parent?graph.byId.get(p.parent):undefined;}return out;}
 function nativeProduct(n:DesignNode){const label=graph.text(n);return products.find(p=>n.name.includes(p.name)||label.includes(p.name));}
 function go(to:string){void navigate(urlParts(to));}
 function catalog(c:string){go('/shop'+(c==='All products'?'':'?category='+encodeURIComponent(c)));}
 function doSearch(){const term=search.trim();const found=term&&products.some(p=>(p.name+' '+p.category+' '+p.description).toLowerCase().includes(term.toLowerCase()));go((found?'/search':'/search/empty')+'?q='+encodeURIComponent(term));}
 function payment(){if(frame==='19:2165'&&form.current&&!form.current.reportValidity())return;go('/checkout/payment/bkash');}
 function copyDetails(){const n=original.nodes.find(n=>n.text?.startsWith('Email:'));const value=n?displayText(n):'';void navigator.clipboard.writeText(value).then(()=>store.setNotice('Account details copied.')).catch(()=>store.setNotice('Select the account text and copy it manually.'));}
 function receipt(){if(order)downloadReceipt(order);else store.setNotice('Open a verified order before downloading its receipt.');}
 function support(title='Talk to our team'){void title;store.setSupportOpen(true);}
 const sourceCards=original.nodes.filter(n=>n.component==='3:247').sort((a,b)=>matrix(a.style)[5]-matrix(b.style)[5]);
 const filteredCards=sourceCards.filter(n=>{const p=nativeProduct(n);return p&&(category==='All products'||p.category===category)&&(!search||(p.name+' '+p.description+' '+p.category).toLowerCase().includes(search.toLowerCase()));});
 const dynamicShop=frame==='19:1660'&&(category!=='All products'||!!search);
 const dynamicSearch=frame==='22:726'&&query.toLowerCase()!=='ai';
 const searchResults=products.filter(p=>(p.name+' '+p.category+' '+p.description).toLowerCase().includes(query.toLowerCase()));
 const row=graph.byId.get('19:1913'),cartItems=store.items.length?store.items:[{product:products[1],quantity:1}];
 const cartExtra=frame==='19:1891'?Math.max(0,cartItems.length-1)*(Number(row?.style.height||250)+24):0;
 const heightDelta=new Map<string,number>(),yDelta=new Map<string,number>();
 const add=(map:Map<string,number>,id:string,v:number)=>map.set(id,(map.get(id)||0)+v);
 // Growing a region moves only following siblings at every enclosing level.
 function expandRegion(id:string,delta:number,includeSelf=true){if(!delta)return;let n=graph.byId.get(id);if(!n)return;if(includeSelf)add(heightDelta,n.id,delta);while(n.parent){const parent=graph.byId.get(n.parent);if(!parent)break;for(const sibling of graph.children.get(parent.id)||[])if((sibling.order??0)>(n.order??0))add(yDelta,sibling.id,delta);add(heightDelta,parent.id,delta);n=parent;}}
 if(cartExtra)expandRegion('19:1913',cartExtra,false);
 // The store's product cards (two columns) replace the design's card stacks on shop, search and cart pages.
 const shopList=products.filter(p=>(category==='All products'||p.category===category)&&(!search||(p.name+' '+p.description+' '+p.category).toLowerCase().includes(search.toLowerCase())));
 const recommended=[...products.filter(p=>!store.items.some(i=>i.product.id===p.id))].sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)).slice(0,4);
 const firstCard=sourceCards[0],lastCard=sourceCards[sourceCards.length-1];
 const gridRegions:Record<string,{list:Product[],span:number,empty?:ReactNode}>=frame==='19:1660'&&firstCard?{[firstCard.id]:{list:shopList,span:matrix(lastCard.style)[5]+Number(lastCard.style.height)-matrix(firstCard.style)[5],empty:<p style={{padding:'24px 0',fontSize:16,color:'#71736a'}}>No matching products. Try another filter.</p>}}
  :frame==='22:726'?{'22:754':{list:searchResults,span:786,empty:<p style={{padding:'12px 0',fontSize:16,color:'#71736a'}}>No products match this search.</p>}}
  :frame==='19:1891'?{'19:1964':{list:recommended,span:1191}}:frame==='19:2049'?{'19:2080':{list:recommended,span:1191}}:{};
 for(const [id,g] of Object.entries(gridRegions))if(gridH[id])expandRegion(id,gridH[id]-g.span,false);
 if(faq)expandRegion(faq,124);
 const descHidden=frame==='19:1798'?new Set(['19:1821','19:1822','19:1839','19:1842','19:1844','19:1846','19:1849','19:1850','19:1864','19:1865','19:1869','19:1873','19:1877']):new Set<string>();
 if(frame==='19:1798'&&buyH)expandRegion('19:1820',buyH-(882-423),false);
 if(frame==='19:1798'&&descH)expandRegion('19:1848',descH-(1694-947),false);
 if(frame==='3:666'){for(const [id,h] of Object.entries(homeH)){const node=graph.byId.get(id);if(node&&h)expandRegion(id,h-Number(node.style.height),false);}}
 const pageHeight=original.height+(heightDelta.get(frame)||0);
 function displayText(n:DesignNode,product?:Product,quantity=1){let t=n.text||'';if(HOME_COPY[t])t=HOME_COPY[t];t=t.replace(/^(Pay ৳ 990) with (bKash|Nagad|Cards)$/,'$1 securely');if(t==='Choose one method to pay ৳ 990.')t='Pay ৳ 990 securely with PayStation.';if(t.startsWith('You’ll continue to '))return store.settings.gateway_enabled?'You’ll continue to PayStation’s secure page to complete payment.':'Online payment is not available right now.';if(t==='Card payment coming soon'&&store.settings.gateway_enabled)return 'Visa & Mastercard via PayStation';if(order&&isOrder)return orderSceneText(t,order);const a=ancestors(n),card=a.some(p=>p.component==='3:247');
  if(card&&product){if(n.id.endsWith(';3:250'))return product.category;if(n.id.endsWith(';3:258'))return product.name;if(n.id.endsWith(';3:259'))return product.description;if(n.id.endsWith(';3:261'))return product.access;if(n.id.endsWith(';3:266'))return money(product.price);}
  if(product&&a.some(p=>p.id==='19:1913')){if(n.id.endsWith(';18:435'))return product.name;if(n.id.endsWith(';18:436'))return product.access;if(n.id.endsWith(';18:439'))return money(product.price*quantity);if(n.id.endsWith(';18:426'))return String(quantity);}
  if(frame==='19:1891'&&!card){if(n.id==='19:1950')return store.coupon?`Coupon ${store.coupon.code} · change`:'Add a coupon code';if(store.discount>0&&n.id==='19:1943')return `Coupon ${store.coupon.code}`;if(store.discount>0&&n.id==='19:1944')return '− '+money(store.discount);if(t==='1 item in your cart'){const q=store.items.reduce((s,i)=>s+i.quantity,0)||1;return `${q} item${q===1?'':'s'} in your cart`;}if(t==='৳ 990')return money(n.id==='19:1948'?store.total||990:store.subtotal||990);}
  if(frame==='19:1660'&&t==='11 products')t=shopList.length+' product'+(shopList.length===1?'':'s');
  if(isCheckout&&!card){if(['64:952','64:1120','64:1036','64:1182'].includes(n.id))return money(store.subtotal||990);if(store.discount>0&&['64:954','64:1122','64:1038','64:1184'].includes(n.id))return `Coupon ${store.coupon.code}`;if(store.discount>0&&['64:955','64:1123','64:1039','64:1185'].includes(n.id))return '− '+money(store.discount);if(t==='Canva Pro')t=active.name+(store.items.length>1?' +'+(store.items.length-1)+' more':'');if(t==='Account access')t=active.access;t=t.replaceAll('৳ 990',money(store.total||990));if(t.startsWith('Your name\n')&&store.customer.email)t=`${store.customer.name}\n${store.customer.whatsapp}\n${store.customer.email}`;}
  if(frame==='19:1798'&&selected.id!=='canva'){t=t.replaceAll('Canva Pro',selected.name).replace('A bigger canvas for your ideas.',selected.name+' for your everyday.').replace('Design & Creative',selected.category).replace('Turn your ideas into something worth sharing.',selected.description).replace('A little more creative freedom.','More possibilities, every day.').replace('Bring presentations, social posts and everyday ideas together in one creative workspace.','Explore '+selected.name+' and review your access details before checkout.').replaceAll('৳ 990',money(selected.price));}
  if(isOrder&&orderId==='TL-1048'&&savedOrder){t=t.replaceAll('Canva Pro',active.name).replaceAll('৳ 990',money(savedOrder.total));if(t==='bKash')t=savedOrder.payment;if(t.includes('login details'))t=`Your ${active.name} login details
appear here after your
payment is verified.`;}
  if(frame==='22:726'&&n.id==='22:753'&&dynamicSearch)t=searchResults.length+' result'+(searchResults.length===1?'':'s')+' for “'+query+'”';
  return t;
 }
 type Action={label:string;to?:string;run?:()=>void;role?:'radio';checked?:boolean;expanded?:boolean};
 function action(n:DesignNode,product?:Product):Action|null{const text=graph.text(n).trim(),base=text.replace(/\s+/g,' '),a=ancestors(n),header=a.some(p=>p.name==='Navigation / Mobile');
  if(n.component==='3:247'){const p=product||nativeProduct(n);return p?{label:'View '+p.name,to:'/product/'+productSlug(p)}:null;}
  if(n.asset&&n.name==='Icon / shopping-bag'&&header)return {label:'View cart',to:store.items.length?'/cart':'/cart/empty'};
  if(n.asset&&n.name==='Icon / menu'&&header)return {label:'Open navigation menu',to:'/menu?from='+encodeURIComponent(location.href)};
  if(n.asset&&a.some(p=>p.name==='Control / Quantity')){const p=product||cartProduct;if(n.name==='Icon / plus')return {label:`Increase ${p.name} quantity`,run:()=>store.change(p.id,1)};if(n.name==='Icon / minus')return {label:`Decrease ${p.name} quantity`,run:()=>{store.change(p.id,-1);if(store.items.length===1&&store.cart[p.id]===1)go('/cart/empty');}};}
  if(n.component==='5:434'){const c=categoryNames.find(c=>base.startsWith(c));return c?{label:c,run:()=>catalog(c)}:null;}
  if(n.name==='All products selected')return {label:'All products',run:()=>catalog('All products')};
  if(isPayment&&n.name.startsWith('Payment option /')){const method=n.name.split(' / ')[1],suffix=method==='bKash'?'bkash':method.toLowerCase();return {label:method,to:'/checkout/payment/'+suffix,role:'radio',checked:location.pathname.endsWith(suffix)};}
  if(n.component==='3:275')return {label:base,expanded:faq===n.id,run:()=>setFaq(faq===n.id?null:n.id)};
  if(n.name==='Promo code'&&frame==='19:1891')return {label:store.coupon?'Change coupon code':'Add a coupon code',run:()=>store.setDialog({title:'Promo code',kind:'promo'})};
  const eligible=n.type==='TEXT'||buttonComponents.has(n.component||'')||n.component==='31:987'||n.component==='3:243'||n.name.startsWith('Action /');
  if(!eligible){if(n.links?.[0]&&frameToPath[n.links[0]])return {label:base||n.name,to:frameToPath[n.links[0]]};return null;}
  if(base==='Add to cart')return {label:base,run:()=>{store.add(active.id);go('/cart');}};
  if(base==='Buy now')return {label:base,run:()=>{store.setCart({[active.id]:1});go('/checkout');}};
  if(base==='Remove'){const p=product||cartProduct;return {label:'Remove '+p.name,run:()=>{store.setCart(old=>{const next={...old};delete next[p.id];return next;});go(store.items.length>1?'/cart':'/cart/empty');}};}
  if(base==='Continue to payment'||base==='02 Payment')return {label:base,run:payment};
  if(base==='Continue to checkout')return {label:base,to:'/checkout'};
  if(base.startsWith('Pay ৳'))return {label:base,run:()=>store.setPayMethod(location.pathname.endsWith('nagad')?'Nagad':location.pathname.endsWith('cards')?'Cards':'bKash')};
  if(base==='Search')return {label:base,run:doSearch};
  if(base==='Copy details')return {label:'View delivery',to:'/account/orders'};
  if(base==='Download receipt')return {label:base,run:receipt};
  if(base==='Close')return {label:'Close navigation menu',to:params.get('from')?.startsWith('/')?params.get('from')!:'/'};
  if(['Sign in','Create account'].includes(base))return {label:base,to:'/sign-in'};
  if(['My account','My orders','Order history','View order history'].includes(base))return {label:base,to:'/account/orders'};
  if(['Home','5xtools'].includes(base))return {label:base,to:'/'};
  if(['Shop','Shop all','All products','Explore the store','View all products','Keep exploring','Browse all products','Back to shop'].includes(base))return {label:base,to:'/shop'};
  if(categoryNames.includes(base))return {label:base,to:'/shop?category='+encodeURIComponent(base)};
  if(base==='Explore creative tools')return {label:base,to:'/shop?category=Design%20%26%20Creative'};
  if(['View order details','View account details','Back to order details'].includes(base))return {label:base,to:order?'/orders/'+order.id:'/account/orders'};
  if(['Back to your details','Edit','01 Your details'].includes(base))return {label:base,to:'/checkout'};
  if(base==='Return to checkout'||base==='Try payment again')return {label:base,to:'/checkout/payment/bkash'};
  if(base==='View cart')return {label:base,to:'/cart'};
  if(base==='How it works')return {label:base,to:'/#how-it-works'};
  if(base==='Privacy · Terms · Refund policy'||base==='About 5xtools')return {label:base,run:()=>store.setDialog({title:base==='About 5xtools'?'About 5xtools':'Store policies',kind:'policy'})};
  if(/^(Talk to our team|Ask our team|Contact support|Request a product|Get help|Get activation help|Need a hand|Help centre)/.test(base))return {label:base,run:()=>support(base)};
  if(n.links?.[0]&&frameToPath[n.links[0]])return {label:base||n.name,to:frameToPath[n.links[0]]};return null;
 }
 const primary=original.nodes.filter(n=>n.type==='TEXT'&&n.text!=='5xtools'&&!n.text?.startsWith('৳')).sort((a,b)=>Number(b.style.fontSize)-Number(a.style.fontSize))[0]?.id;
 function renderNode(n:DesignNode,insideAction=false,contextProduct?:Product,quantity=1,override?:CSSProperties,skipCart=false):ReactNode{
  if(n.name==='Payment options'&&!override)return <PayStationChoice key={n.id} style={n.style}/>;
  if(frame==='19:1891'&&n.id==='19:1913'&&!skipCart)return cartItems.map((item,i)=><span key={item.product.id}>{renderNode(n,false,item.product,item.quantity,shift(n.style,i*(Number(n.style.height)+24)),true)}</span>);
  if(false&&dynamicSearch&&n.id==='22:754'){const style={...n.style,height:Number(n.style.height)+(heightDelta.get(n.id)||0)};return <div key={n.id} data-node-id={n.id} style={style}>{searchResults.length?searchResults.map((p,i)=><span key={p.id}>{renderNode(sourceCards[0],false,p,1,{...sourceCards[0].style,transform:`matrix(1,0,0,1,0,${i*405})`})}</span>):<p style={{padding:24}}>No matching products. Try another search.</p>}</div>;}
  if(gridRegions[n.id]){const g=gridRegions[n.id];let st={...n.style};if(yDelta.has(n.id))st=shift(st,yDelta.get(n.id)!);return <ProductGrid key={n.id} style={st} list={g.list} columns={2} compact empty={g.empty} onHeight={h=>setGridH(o=>o[n.id]===h?o:{...o,[n.id]:h})}/>;}
  if(frame==='19:1660'&&n.component==='3:247'&&n.parent==='19:1674')return null;
  if(descHidden.has(n.id))return null;
  let style:CSSProperties={...n.style,...override};
  if(heightDelta.has(n.id))style.height=Number(style.height)+heightDelta.get(n.id)!;
  if(yDelta.has(n.id))style=shift(style,yDelta.get(n.id)!);
  if(n.id===frame){style={...style,position:'relative',transform:'none',height:pageHeight,margin:0};}
  if(frame==='3:666'&&n.id==='3:684')return <HomeHero key={n.id} style={style} compact onHeight={h=>setHomeH(o=>o['3:684']===h?o:{...o,'3:684':h})}/>;
  if(frame==='3:666'&&n.id==='3:719')return <PopularProducts key={n.id} style={style} compact onHeight={h=>setHomeH(o=>o['3:719']===h?o:{...o,'3:719':h})}/>;
  if(frame==='19:1798'&&n.id==='19:1814')return <ProductArtwork key={n.id} product={selected} style={style}/>;
  if(frame==='19:1798'&&n.id==='19:1820')return <ProductBuyPanel key={n.id} product={selected} style={{...style,width:342}} compact onHeight={setBuyH} onAdd={()=>{store.add(selected.id);go('/cart');}} onBuy={()=>{store.setCart({[selected.id]:1});go('/checkout');}}/>;
  if(frame==='19:1798'&&n.id==='19:1848')return <ProductDescription key={n.id} product={selected} style={{...style,width:342,whiteSpace:'normal'}} compact onHeight={setDescH}/>;
  if(store.discount>0&&n.id==='19:1944')Object.assign(style,{width:150,transform:'matrix(1,0,0,1,144,0)',textAlign:'right',color:'#1f6b3b'}); // Coupon discount (see ScenePage).
  if(n.name.startsWith('Business footer / ')||n.name.startsWith('Store header / '))return <FooterSceneText key={n.id} node={n} style={style}/>;
  if(false&&dynamicShop&&n.component==='3:247'){const index=filteredCards.findIndex(c=>c.id===n.id);style.transform=`matrix(1,0,0,1,24,${matrix(sourceCards[0].style)[5]+index*405})`;}
  if(n.component==='5:434'){const c=categoryNames.find(c=>graph.text(n).startsWith(c));style.backgroundColor=category===c?'#F3EFE5':'transparent';}
  const categoryParent=ancestors(n).find(p=>p.component==='5:434');if(n.type==='TEXT'&&categoryParent&&graph.text(categoryParent).startsWith(category))style.color='var(--brand)';
  const categoryAll=ancestors(n).find(p=>p.name==='All products selected');if(category!=='All products'&&categoryAll&&n.type==='TEXT')style.color='#242521';if(n.name==='All products selected'&&category!=='All products')style.backgroundColor='transparent';
  if(contextProduct&&n.name==='Product artwork')style.backgroundColor=contextProduct.background;
  const label=displayText(n,contextProduct,quantity);
  if(order){
   if(n.name==='Item'||n.name==='Activation header')style.width=294;
   if(n.name==='Plan')style.width=210;
   if(n.name==='Ready status')style.width=170;
   if(n.name==='Status / Ready to activate')style.width=150;
   if(n.type==='TEXT'&&['Canva Pro','Ready to use','READY TO USE'].includes(n.text||'')){style.width=n.text==='Canva Pro'?210:140;style.whiteSpace='nowrap';if(n.text==='Canva Pro'&&order.product_name.length>18)style.fontSize=20;}
   if(n.type==='TEXT'&&n.text==='৳ 990')Object.assign(style,{left:'auto',right:0,transform:'none',width:'max-content',whiteSpace:'nowrap'});
  }
  if(frame==='19:1891'&&!contextProduct&&n.type==='TEXT'&&/^৳ [\d,]+$/.test(label)&&label.length>5){style.whiteSpace='nowrap';style.fontSize=(Number(style.fontSize)||16)*Math.max(.7,5.6/label.length);}
  if(contextProduct&&n.type==='TEXT'&&ancestors(n).some(p=>p.id==='19:1913')){const fs=Number(style.fontSize)||22;if(n.id.endsWith(';18:435')){Object.assign(style,{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'});if(label.length>10)style.fontSize=fs*Math.max(.72,10/label.length);}if(n.id.endsWith(';18:439')){style.whiteSpace='nowrap';if(label.length>5)style.fontSize=fs*Math.max(.7,5.6/label.length);}}
  let inputKey:'name'|'whatsapp'|'email'|undefined;if(n.text==='Your full name')inputKey='name';if(n.text==='+880 17XX XXX XXX')inputKey='whatsapp';if(n.text==='you@example.com')inputKey='email';
  if(inputKey){const key=inputKey,parent=graph.byId.get(n.parent!);return <input key={n.id} data-node-id={n.id} aria-label={key==='name'?'Full name':key==='whatsapp'?'WhatsApp number':'Email address'} style={{...style,width:Number(parent?.style.width||292)-matrix(n.style)[4]-17,height:25,color:store.customer[key]?'#242521':style.color}} className="native-input" required type={key==='email'?'email':key==='whatsapp'?'tel':'text'} autoComplete={key==='name'?'name':key==='email'?'email':'tel'} minLength={key==='name'?2:undefined} pattern={key==='whatsapp'?'(?:\\+?8801|01)[3-9][0-9]{8}':key==='name'?'.*\\S.*':undefined} placeholder={n.text} value={store.customer[key]} onChange={e=>store.setCustomer(old=>({...old,[key]:e.target.value}))}/>;}
  if(n.type==='TEXT'&&(n.id==='22:749'||n.id==='22:838'||n.text==='Search tools and subscriptions')){const parent=graph.byId.get(n.parent!);const end=n.id==='22:749'||n.id==='22:838'?118:18;return <input key={n.id} data-node-id={n.id} aria-label="Search the collection" className="native-input" style={{...style,width:Number(parent?.style.width||342)-matrix(n.style)[4]-end,minWidth:40}} type="search" placeholder={n.text==='Search tools and subscriptions'?n.text:undefined} value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();doSearch();}}}/>;}
  const act=insideAction?null:action(n,contextProduct);
  const children=graph.children.get(n.id)||[];let content:ReactNode=n.asset?<img draggable={false} alt="" aria-hidden="true" src={original.assetRoot+n.asset} style={{display:'block',width:'100%',height:'100%'}}/>:n.type==='TEXT'?label:children.map(c=>renderNode(c,insideAction||!!act,contextProduct,quantity));
  if(n.asset&&contextProduct&&!(contextProduct.id==='canva'&&n.component==='3:174')&&ancestors(n).some(p=>p.id==='19:1913'||p.component==='3:247')&&['3:174','3:177','3:171','3:183','3:186','3:189','3:180','122:86','122:101','122:126','122:159'].includes(n.component||''))content=<img alt="" src={'/brands/'+contextProduct.id+'.svg'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>;
  if(n.asset&&n.component==='3:174'&&!ancestors(n).some(p=>p.component==='3:247')&&((frame==='19:1798'&&selected.id!=='canva')||((isCheckout||isOrder)&&active.id!=='canva')))content=<img alt="" src={'/brands/'+active.id+'.svg'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>;
  if(order&&n.asset&&n.component==='3:174'){const brand=products.find(p=>order.product_name.startsWith(p.name));if(brand)content=<img alt="" src={'/brands/'+brand.id+'.svg'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>;}
  if(faq&&n.asset&&n.name==='Icon / plus'&&ancestors(n).some(p=>p.id===faq))content=<Minus style={{width:'100%',height:'100%'}}/>;
  if(n.type==='TEXT'&&n.style.whiteSpace==='pre'&&label===n.text)content=<FittedText width={Number(n.style.width)} text={label}>{content}</FittedText>;
  if(n.component==='3:275'&&faq===n.id){const index=original.nodes.filter(x=>x.component==='3:275').findIndex(x=>x.id===n.id);content=<>{content}<span className="mobile-faq-answer" style={{position:'absolute',left:0,top:Number(n.style.height)+8,width:'100%',fontSize:14,lineHeight:'21px',color:'#71736a'}}>{faqAnswers[index]||faqAnswers[0]}</span></>;}
  const anchor=n.name==='Mobile how it works'?'how-it-works':n.name==='Mobile FAQs'?'faq':undefined;
  const props={'data-node-id':n.id,id:anchor,style,className:n.type==='TEXT'?'native-text':'native-box'};
  if(act?.to)return <Link key={n.id} {...props} className="native-action" {...urlParts(act.to)} aria-label={act.label} role={act.role} aria-checked={act.role?act.checked:undefined}>{content}</Link>;
  if(act?.run)return <button key={n.id} {...props} className="native-action" type="button" aria-label={act.label} aria-expanded={act.expanded} onClick={act.run}>{content}</button>;
  if(n.type==='TEXT'){if(n.id===primary&&frame!=='31:991')return <h1 key={n.id} {...props}>{content}</h1>;if(Number(n.style.fontSize)>=24&&n.text!=='5xtools')return <h2 key={n.id} {...props}>{content}</h2>;return <span key={n.id} {...props}>{content}</span>;}
  return <div key={n.id} {...props}>{content}</div>;
 }
 return <main className="design-viewport mobile-viewport" ref={viewport} data-screen={frame} style={{maxWidth:585,height:pageHeight*scale}}>{frame==='31:991'&&<h1 className="sr-only">Navigation menu</h1>}<form ref={form} className="design-canvas" style={{width:390,height:pageHeight,transform:`scale(${scale})`}} onSubmit={e=>{e.preventDefault();if(frame==='19:2165')payment();else doSearch();}}>{renderNode(graph.byId.get(frame)!)}</form></main>;
}
