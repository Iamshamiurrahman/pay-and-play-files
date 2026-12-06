// @ts-nocheck
import { withStoreChrome } from '@/figma/header-scene';
import { FooterSceneText } from '@/components/legal/FooterSceneText';
import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {Link,useLocation,useNavigate} from '@tanstack/react-router';
import {Minus,Plus} from 'lucide-react';
import type {DesignNode,DesignScene} from './scene-types';
import {helpPages,frameToPath,type HelpKind} from './screens';
import {usePreview,type Draft,type FormKind} from './store';
import {useStore as useAccountStore} from '../account/store';
import {faqs,firstQuestion} from './faq-data';
import {urlParts} from './Helpers';
import {useServerFn} from '@tanstack/react-start';
import {submitHelpRequest} from '@/lib/admin-cms.functions';
const modules=import.meta.glob<DesignScene>('./design/*.json',{eager:true,import:'default'});
const buttons=new Set(['3:190','3:192','3:194']);
function matrix(s:CSSProperties){const m=String(s.transform||'matrix(1,0,0,1,0,0)').match(/matrix\(([^)]+)\)/);return m?m[1].split(',').map(Number):[1,0,0,1,0,0];}
function shift(s:CSSProperties,y:number){const a=matrix(s);a[5]+=y;return {...s,transform:`matrix(${a.join(',')})`};}
function FittedText({width,text,children}:{width:number;text:string;children:ReactNode}){const ref=useRef<HTMLSpanElement>(null);const [ratio,setRatio]=useState(1);useEffect(()=>{let alive=true;void document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(alive&&ref.current?.scrollWidth)setRatio(Math.max(.8,Math.min(1.2,width/ref.current.scrollWidth)));}));return()=>{alive=false;};},[width,text]);return <span ref={ref} style={{position:'absolute',left:0,top:0,display:'block',width:'max-content',transformOrigin:'top left',transform:`scaleX(${ratio})`}}>{children}</span>;}
function useMobile(){const [mobile,setMobile]=useState(false);useEffect(()=>{const m=window.matchMedia('(max-width:1199px)'),update=()=>setMobile(m.matches);update();m.addEventListener('change',update);return()=>m.removeEventListener('change',update);},[]);return mobile;}
export function HelpPage({kind}:{kind:HelpKind}){const mobile=useMobile(),store=usePreview(),location=useLocation(),page=helpPages.find(p=>p.kind===kind)!;const params=new URL(location.href,'https://5xtools.local').searchParams,q=params.get('q')||'',topic=params.get('topic');useEffect(()=>{if(kind==='help'){store.setHelpQuery(q);store.setTopic(topic);store.setOpenQuestion(firstQuestion);}},[kind,q,topic]);return <ScenePage key={mobile?page.mobile:page.desktop} frame={mobile?page.mobile:page.desktop} kind={kind}/>;}
export function SourcePreview({frame}:{frame:string}){const p=helpPages.find(p=>p.desktop===frame||p.mobile===frame);return p?<ScenePage key={frame} frame={frame} kind={p.kind}/>:<main className="review-container"><h1>Source page not found</h1><Link to="/screens">Review all Help screens</Link></main>;}
function ScenePage({frame,kind}:{frame:string;kind:HelpKind}){
 const original=withStoreChrome(modules[`./design/${frame.replace(':','-')}.json`]),store=usePreview(),account=useAccountStore(),location=useLocation(),navigate=useNavigate();
 const viewport=useRef<HTMLDivElement>(null),form=useRef<HTMLFormElement>(null),faqFlow=useRef<HTMLDivElement>(null);const [scale,setScale]=useState(1),[measuredFaq,setMeasuredFaq]=useState(0),[sending,setSending]=useState(false);const submitHelp=useServerFn(submitHelpRequest);
 const graph=useMemo(()=>{const map=new Map(original.nodes.map(n=>[n.id,n])),children=new Map<string,DesignNode[]>();for(const n of original.nodes)if(n.parent){const list=children.get(n.parent)||[];list.push(n);children.set(n.parent,list);}for(const list of children.values())list.sort((a,b)=>(a.order??0)-(b.order??0));const cache=new Map<string,string>();const text=(n:DesignNode):string=>{if(cache.has(n.id))return cache.get(n.id)!;const value=n.text??(children.get(n.id)||[]).map(text).join(' ').replace(/\s+/g,' ').trim();cache.set(n.id,value);return value;};return {map,children,text};},[original]);
 const faqSection=original.nodes.find(n=>n.name==='Frequently asked questions'),faqChildren=faqSection?graph.children.get(faqSection.id)||[]:[],firstRow=faqChildren.find(n=>n.name==='Expanded first answer');
 const nativeRows=faqChildren.filter(n=>n.name==='Expanded first answer'||n.component==='18:499'),lastRow=nativeRows.at(-1);
 const rowX=firstRow?matrix(firstRow.style)[4]:24,rowY=firstRow?matrix(firstRow.style)[5]:0,rowWidth=Number(firstRow?.style.width||342),bottomPad=faqSection&&lastRow?Number(faqSection.style.height)-matrix(lastRow.style)[5]-Number(lastRow.style.height):48;
 const filteredFaqs=faqs.filter(f=>(!store.topic||f.topic===store.topic)&&(!store.helpQuery||(f.question+' '+f.answer).toLowerCase().includes(store.helpQuery.toLowerCase())));
 const customFaq=kind==='help'&&(store.openQuestion!==firstQuestion||!!store.helpQuery||!!store.topic),faqDelta=customFaq&&faqSection&&measuredFaq?measuredFaq-Number(faqSection.style.height):0,pageHeight=original.height+faqDelta;

 useEffect(()=>{const el=viewport.current;if(!el)return;const update=()=>setScale(Math.min(original.width<600?1.5:1,el.clientWidth/original.width));update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect();},[original.width]);
 useEffect(()=>{const el=faqFlow.current;if(!customFaq||!el){setMeasuredFaq(0);return;}const update=()=>setMeasuredFaq(rowY+el.offsetHeight+bottomPad);update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect();},[customFaq,frame,rowY,bottomPad,store.helpQuery,store.topic,store.openQuestion]);
 function go(path:string){void navigate(urlParts(path));}
 function ancestors(n:DesignNode){const list:DesignNode[]=[];let p=n.parent?graph.map.get(n.parent):undefined;while(p){list.push(p);p=p.parent?graph.map.get(p.parent):undefined;}return list;}
 function scrollFaq(){requestAnimationFrame(()=>document.getElementById('faq')?.scrollIntoView({block:'start'}));}
 function clearFilters(){store.setHelpQuery('');store.setTopic(null);store.setOpenQuestion(firstQuestion);}
 function field(n:DesignNode){const root=ancestors(n).find(n=>n.component==='5:419'||n.component==='18:495');if(!root)return null;const label=(graph.children.get(root.id)||[]).find(c=>c.id.endsWith(';5:420')||c.id.endsWith(';18:496'))?.text||'';let key:keyof Draft;if(label==='Your name')key='name';else if(label==='Email address')key='email';else if(label.startsWith('Order number'))key='order';else if(label==='Subject')key='subject';else if(label==='Product or tool name')key='product';else if(label.startsWith('Preferred plan'))key='plan';else if(label==='Your message'||label==='Anything else we should know?')key='message';else return null;return {root,label,key,id:'help-field-'+root.id.replace(/[^a-z0-9]/gi,'-')};}
 function submit(){if(kind!=='contact'&&kind!=='request'){scrollFaq();return;}const keys:(keyof Draft)[]=kind==='contact'?['name','email','subject','message']:['name','email','product'];for(const key of keys){const el=form.current?.querySelector<HTMLInputElement|HTMLTextAreaElement>(`[data-field="${key}"]`);if(el&&!el.checkValidity()){el.reportValidity();return;}}const values={...store.drafts[kind]};if(sending)return;setSending(true);void submitHelp({data:{kind:kind as FormKind,name:values.name,email:values.email,order:values.order||undefined,subject:values.subject||undefined,product:values.product||undefined,plan:values.plan||undefined,message:values.message||undefined}}).then(()=>{store.setLastSubmission({kind:kind as FormKind,values});store.setNotice(kind==='contact'?'Message sent to the 5xtools team.':'Product request sent.');go('/message-received?type='+kind);}).catch(()=>store.setNotice('Could not send right now. Please try again or message us on WhatsApp.')).finally(()=>setSending(false));}
 type Action={label:string;to?:string;run?:()=>void;expanded?:boolean;pressed?:boolean};
 function action(n:DesignNode):Action|null{const base=graph.text(n).replace(/\s+/g,' ').trim(),a=ancestors(n),header=a.some(p=>p.name.startsWith('Navigation /'));
  if(n.asset&&header){if(n.name==='Icon / menu')return {label:'Open navigation menu',to:'/menu'};if(n.name==='Icon / shopping-bag')return {label:'View shopping bag',to:'/cart'};if(n.name==='Icon / search')return {label:'Search the store',to:'/search'};}
  if(n.component==='18:475'){const title=(graph.children.get(n.id)||[]).find(c=>c.id.endsWith(';18:479'))?.text||base;if(kind==='help'){const topic=title.startsWith('Orders')?'orders':title.startsWith('Payments')?'payments':'account';return {label:title,pressed:store.topic===topic,run:()=>{store.setTopic(store.topic===topic?null:topic);store.setHelpQuery('');scrollFaq();}};}return {label:title,to:'/help'};}
  if(kind==='help'&&((n.parent===firstRow?.id&&base===firstQuestion)||n.text===firstQuestion))return {label:firstQuestion,expanded:true,run:()=>store.setOpenQuestion(null)};
  if(n.component==='18:499')return {label:base,expanded:false,run:()=>store.setOpenQuestion(base)};
  if(n.type!=='TEXT'&&!buttons.has(n.component||'')&&!n.name.startsWith('Action /'))return null;
  if(base==='Send message'||base==='Send product request')return {label:base,run:submit};
  if(['Contact support','Get help','Talk to our team'].includes(base))return {label:base,to:'/contact'};
  if(base==='Request a product')return {label:base,to:'/request-product'};
  if(['Visit help centre','Help centre','FAQs','Read answers'].includes(base))return {label:base,to:'/help'};
  if(base==='About 5xtools')return {label:base,to:'/about'};
  if(['Privacy policy','Terms of service','Refund policy'].includes(base)&&n.id!==primary)return {label:base,to:base==='Privacy policy'?'/privacy-policy':base==='Terms of service'?'/terms-of-service':'/refund-policy'};
  if(/^0[1-5]\s{2}/.test(n.text||''))return {label:base,to:location.pathname+'#section-'+base.slice(0,2)};
  if(['View my orders','My orders'].includes(base))return {label:base,to:'/account/orders'};
  if(base==='Sign in')return {label:base,to:account.signedIn?'/account':'/sign-in'};
  if(base==='5xtools')return {label:base,to:'/'};
  if(['Shop all','All products','Keep exploring','Explore the collection','Explore the store'].includes(base))return {label:base,to:'/shop'};
  if(['AI Assistants','Design & Creative','Entertainment'].includes(base))return {label:base,to:'/shop?category='+encodeURIComponent(base)};
  if(n.links?.[0]&&frameToPath[n.links[0]])return {label:base||n.name,to:frameToPath[n.links[0]]};return null;
 }
 const heading={help:'A little clarity goes a long way.',contact:'A human when you need one.',request:'Your next great tool starts here.',about:'A little upgrade can change your day.',privacy:'Privacy policy',terms:'Terms of service',refund:'Refund policy',received:'Your message is with us.'}[kind];
 const primary=original.nodes.find(n=>n.text?.replace(/\s+/g,' ')===heading)?.id||original.nodes.filter(n=>n.type==='TEXT'&&n.text!=='5xtools').sort((a,b)=>Number(b.style.fontSize)-Number(a.style.fontSize))[0]?.id;
 function render(n:DesignNode,insideAction=false):ReactNode{
  let style:CSSProperties={...n.style};if(n.id===frame)Object.assign(style,{position:'relative',transform:'none',margin:0,height:pageHeight});
  if(faqDelta&&faqSection){if(n.id===faqSection.id)style.height=Number(style.height)+faqDelta;if(n.parent===frame&&(n.order??0)>(faqSection.order??0))style=shift(style,faqDelta);}
  if(n.name.startsWith('Business footer / ')||n.name.startsWith('Store header / '))return <FooterSceneText key={n.id} node={n} style={style}/>;
  if(customFaq&&n.id===faqSection?.id){const heading=faqChildren.find(c=>c.type==='TEXT');return <section key={n.id} data-node-id={n.id} id="faq" className="help-box" style={style}>{heading&&render(heading)}<div className="help-faq-flow" ref={faqFlow} style={{position:'absolute',left:rowX,top:rowY,width:rowWidth}}>{filteredFaqs.length?filteredFaqs.map(f=>{const open=store.openQuestion===f.question;return <div className="help-faq-live-row" key={f.question}><button type="button" className={open?'help-faq-question is-open':'help-faq-question'} aria-expanded={open} onClick={()=>store.setOpenQuestion(open?null:f.question)}><span>{f.question}</span>{open?<Minus size={20}/>:<Plus size={20}/>}</button>{open&&<p className="help-faq-answer">{f.answer}{'link'in f&&<Link {...urlParts(f.link)} className="ml-2 underline">{f.linkLabel}</Link>}</p>}</div>; }):<div className="help-no-results"><p>No matching answers.</p><p className="mt-3 text-sm text-[#71736a]">Try another topic or contact our team.</p><div className="mt-5 flex flex-wrap gap-3"><button type="button" className="ui-secondary" onClick={clearFilters}>Clear filters</button><Link {...urlParts('/contact')} className="ui-button">Contact support</Link></div></div>}</div></section>;}
  if(n.component==='18:475'&&kind==='help'&&store.topic){const title=(graph.children.get(n.id)||[]).find(c=>c.id.endsWith(';18:479'))?.text||'';const topic=title.startsWith('Orders')?'orders':title.startsWith('Payments')?'payments':'account';if(store.topic===topic)style.boxShadow='inset 0 0 0 1px var(--brand)';}
  const f=n.type==='TEXT'?field(n):null;
  if(f&&(n.id.endsWith(';5:422')||n.id.endsWith(';18:498'))&&(kind==='contact'||kind==='request')){const parent=graph.map.get(n.parent!)!,isText=n.id.endsWith(';18:498'),key=f.key,required=key==='name'||key==='email'||(kind==='contact'&&(key==='subject'||key==='message'))||(kind==='request'&&key==='product'),minLength=key==='name'||key==='subject'||key==='product'?2:kind==='contact'&&key==='message'?10:undefined;const props={id:f.id,'data-node-id':n.id,'data-field':key,'aria-label':f.label,name:key,className:'help-input',style:{...style,width:Number(parent.style.width)-matrix(n.style)[4]-17,height:isText?Number(parent.style.height)-matrix(n.style)[5]-17:25,color:store.drafts[kind][key]?'#242521':style.color},value:store.drafts[kind][key],placeholder:n.text,required,minLength,onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>store.updateDraft(kind,key,e.target.value)};
   return isText?<textarea key={n.id} {...props}/>:<input key={n.id} {...props} type={key==='email'?'email':'text'} pattern={['name','subject','product'].includes(key)?'.*\\S.*':undefined} autoComplete={key==='name'?'name':key==='email'?'email':undefined}/>;
  }
  if(n.text==='Search help topics'){const parent=graph.map.get(n.parent!);return <input key={n.id} data-node-id={n.id} aria-label="Search help topics" className="help-input" type="search" style={{...style,width:Number(parent?.style.width||760)-matrix(n.style)[4]-17,height:25}} placeholder={n.text} value={store.helpQuery} onChange={e=>store.setHelpQuery(e.target.value)}/>;}
  const policyLine=n.type==='TEXT'&&((n.text||'').includes('Privacy policy')&&(n.text||'').includes('Terms of service')||(n.text||'').startsWith('Privacy  ·'));
  const act=insideAction||policyLine?null:action(n);
  let content:ReactNode=n.asset?<img alt="" aria-hidden="true" draggable={false} src={original.assetRoot+n.asset} style={{display:'block',width:'100%',height:'100%'}}/>:n.type==='TEXT'?n.text:(graph.children.get(n.id)||[]).map(c=>render(c,insideAction||!!act));
  if(policyLine)content=(n.text||'').split(/(Privacy policy|Terms of service|Refund policy|Privacy|Terms)/g).map((s,i)=>['Privacy policy','Privacy','Terms of service','Terms','Refund policy'].includes(s)?<Link key={i} {...urlParts(s.startsWith('Privacy')?'/privacy-policy':s.startsWith('Terms')?'/terms-of-service':'/refund-policy')} className="help-legal-link">{s}</Link>:s);
  if(n.type==='TEXT'&&n.style.whiteSpace==='pre')content=<FittedText width={Number(n.style.width)} text={n.text||''}>{content}</FittedText>;
  const sectionNumber=n.type==='TEXT'&&/^0[1-5]\s*\//.test(n.text||'')?(n.text||'').slice(0,2):null;
  const props={'data-node-id':n.id,id:sectionNumber?'section-'+sectionNumber:n.id===faqSection?.id?'faq':undefined,style,className:n.type==='TEXT'?'help-text':'help-box'};
  if(f&&(n.id.endsWith(';5:420')||n.id.endsWith(';18:496')))return <label key={n.id} {...props} htmlFor={f.id}>{content}</label>;
  if(act?.to)return <Link key={n.id} {...props} {...urlParts(act.to)} className="help-action" aria-label={act.label}>{content}</Link>;
  if(act?.run)return <button key={n.id} {...props} type="button" className="help-action" aria-label={act.label} aria-expanded={act.expanded} aria-pressed={act.pressed} onClick={act.run}>{content}</button>;
  if(n.type==='TEXT'){if(n.id===primary)return <h1 key={n.id} {...props}>{content}</h1>;if(Number(style.fontSize)>=24&&n.text!=='5xtools')return <h2 key={n.id} {...props}>{content}</h2>;return <span key={n.id} {...props}>{content}</span>;}
  return <div key={n.id} {...props}>{content}</div>;
 }
 return <main className="help-viewport" data-screen={frame} data-help-kind={kind} ref={viewport} style={{maxWidth:original.width<600?original.width*1.5:original.width,height:pageHeight*scale}}><form ref={form} noValidate className="help-canvas" style={{width:original.width,height:pageHeight,transform:`scale(${scale})`}} onSubmit={e=>{e.preventDefault();submit();}}>{render(graph.map.get(frame)!)}</form></main>;
}
