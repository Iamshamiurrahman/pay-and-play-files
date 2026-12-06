// @ts-nocheck
import { withStoreChrome } from '@/figma/header-scene';
import { useStore as useShopStore } from '@/figma/store';
import { FooterSceneText } from '@/components/legal/FooterSceneText';
import { useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode } from 'react';
import { Link,useLocation,useNavigate } from '@tanstack/react-router';
import type { DesignNode,DesignScene } from './scene-types';
import { accountPages,frameToPath,type AccountKind } from './screens';
import { useStore,validEmail,validWhatsApp,type FieldKey } from './store';
import { urlParts } from './Helpers';
import { supabase } from '@/integrations/supabase/client';
import { useServerFn } from '@tanstack/react-start';
import { getMyProfile,saveMyProfile } from '@/lib/profile.functions';
import { Button } from '@/components/ui/button';
import { OrdersPanel } from './OrdersPanel';
const modules=import.meta.glob<DesignScene>('./design/*.json',{eager:true,import:'default'});
const buttons=new Set(['3:190','3:192','3:194']);
// Sign-in is email only (no SMS). Supabase emails a sign-in link; a 6-digit code works only if the email template includes one.
const COPY:Record<string,string>={'Use a one-time code sent to your email. No password is needed.':'We email you a secure sign-in link. No password is needed.','Your orders, one code away.':'Your orders, one email away.','Use the WhatsApp number or email from checkout. We’ll send a sign-in code.':'Use the email you gave at checkout. We’ll email you a secure sign-in link.','WhatsApp number or email':'Email address','Send sign-in code':'Email me a sign-in link','Check your messages.':'Check your email.','Enter the 6-digit code sent to your email.':'We emailed you a sign-in link. Open it on this device.','Verification code':'6-digit code (only if your email has one)','Didn’t receive it? Resend code':'Didn’t get it? Check Spam, or resend the email','Use another number or email':'Use another email'};
const CENTERED=new Set(['Send sign-in code','Use another number or email']);
function matrix(style:CSSProperties){const m=String(style.transform||'matrix(1,0,0,1,0,0)').match(/matrix\(([^)]+)\)/);return m?m[1].split(',').map(Number):[1,0,0,1,0,0];}
function FittedText({width,text,children}:{width:number;text:string;children:ReactNode}){const ref=useRef<HTMLSpanElement>(null);const [ratio,setRatio]=useState(1);useEffect(()=>{let alive=true;void document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(alive&&ref.current?.scrollWidth)setRatio(Math.max(.8,Math.min(1.2,width/ref.current.scrollWidth)));}));return()=>{alive=false;};},[width,text]);return <span ref={ref} style={{position:'absolute',left:0,top:0,display:'block',width:'max-content',transformOrigin:'top left',transform:`scaleX(${ratio})`}}>{children}</span>;}
export function sceneData(id:string){const data=modules[`./design/${id.replace(':','-')}.json`];if(!data)throw new Error('Missing Account source frame '+id);return withStoreChrome(data);}
function useMobile(){const [mobile,setMobile]=useState(false);useEffect(()=>{const media=window.matchMedia('(max-width:1199px)'),update=()=>setMobile(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);return mobile;}
export function AccountPage({kind}:{kind:AccountKind}){const mobile=useMobile(),page=accountPages.find(p=>p.kind===kind)!;return <ScenePage key={mobile?page.mobile:page.desktop} frame={mobile?page.mobile:page.desktop} kind={kind}/>;}
export function SourcePreview({frame}:{frame:string}){const page=accountPages.find(p=>p.desktop===frame||p.mobile===frame);return page?<ScenePage key={frame} frame={frame} kind={page.kind}/>:<main className="review-container"><h1>Source screen not found</h1><Link to="/screens">Review Account screens</Link></main>;}
function ScenePage({frame,kind}:{frame:string;kind:AccountKind}){
 const original=sceneData(frame),store=useStore(),support=useShopStore(),location=useLocation(),navigate=useNavigate();const form=useRef<HTMLFormElement>(null),viewport=useRef<HTMLDivElement>(null);const [scale,setScale]=useState(1);
 const loadProfile=useServerFn(getMyProfile),saveProfileData=useServerFn(saveMyProfile);const [busy,setBusy]=useState(false),[profileState,setProfileState]=useState('loading');
 useEffect(()=>{if(kind!=='settings')return;let alive=true;void supabase.auth.getUser().then(async ({data})=>{if(!alive)return;if(!data.user){setProfileState('out');return;}try{const profile=await loadProfile();if(!alive)return;store.setValues(old=>({...old,...profile,loginEmail:profile.email}));store.setSavedProfile({...profile,loginEmail:profile.email});store.setSignedIn(true);setProfileState('in');}catch{if(alive)setProfileState('error');}});return()=>{alive=false;};},[kind,loadProfile]);
 useEffect(()=>{if(kind==='settings'&&profileState==='out')go('/sign-in');},[kind,profileState]);
 const intent=new URL(location.href,'https://5xtools.local').searchParams.get('intent');

 useEffect(()=>{const el=viewport.current;if(!el)return;const resize=()=>setScale(Math.min(original.width<600?1.5:1,el.clientWidth/original.width));resize();const observer=new ResizeObserver(resize);observer.observe(el);return()=>observer.disconnect();},[original.width,profileState]);
 const graph=useMemo(()=>{const byId=new Map(original.nodes.map(n=>[n.id,n]));const children=new Map<string,DesignNode[]>();for(const n of original.nodes)if(n.parent){const list=children.get(n.parent)||[];list.push(n);children.set(n.parent,list);}for(const list of children.values())list.sort((a,b)=>(a.order??0)-(b.order??0));const cache=new Map<string,string>();const text=(n:DesignNode):string=>{if(cache.has(n.id))return cache.get(n.id)!;const value=n.text??(children.get(n.id)||[]).map(text).join(' ').replace(/\s+/g,' ').trim();cache.set(n.id,value);return value;};return {byId,children,text};},[original]);
 const panelNode=kind==='overview'||kind==='orders'?original.nodes.find(n=>n.name==='Account content'):undefined;const [panelH,setPanelH]=useState<number|null>(null);
 // Real orders replace the design's sample rows; the measured height grows the columns and moves the footer.
 const grow=useMemo(()=>{const top=panelNode?matrix(panelNode.style)[5]:0,siblings=panelNode?(graph.children.get(panelNode.parent!)||[]).filter(c=>c.id!==panelNode.id):[],floor=Math.max(0,...siblings.map(c=>matrix(c.style)[5]+Number(c.style.height))),extra=panelNode&&panelH!=null?Math.max(top+panelH,floor)-(top+Number(panelNode.style.height)):0;const taller=new Set<string>(),moved=new Set<string>();if(extra){let x:DesignNode|undefined=panelNode;while(x?.parent){const parent=graph.byId.get(x.parent);if(!parent)break;const bottom=matrix(x.style)[5]+Number(x.style.height);for(const s of graph.children.get(parent.id)||[])if(s.id!==x.id&&matrix(s.style)[5]>=bottom-1)moved.add(s.id);if(parent.id!==frame)taller.add(parent.id);x=parent;}}return {extra,taller,moved};},[panelNode,panelH,graph,frame]);
 function ancestors(n:DesignNode){const out:DesignNode[]=[];let p=n.parent?graph.byId.get(n.parent):undefined;while(p){out.push(p);p=p.parent?graph.byId.get(p.parent):undefined;}return out;}
 function go(path:string){void navigate(urlParts(path));}
 function notice(message:string,to?:string,label?:string){store.setNotice({message,to,label});}
 function field(n:DesignNode){const root=ancestors(n).find(p=>p.component==='5:419');if(!root)return null;const label=(graph.children.get(root.id)||[]).find(x=>x.id.endsWith(';5:420'))?.text||'';let key:FieldKey;
  if(label==='WhatsApp number or email')key='contact';else if(label==='Verification code')key='code';else if(label==='Full name')key='name';else if(label==='New password')key='password';else if(label==='Confirm new password')key='confirmPassword';else if(label.startsWith('Phone number'))key='phone';else if(label==='WhatsApp number')key='whatsapp';else if(label.startsWith('Email address'))key=kind==='reset'?'resetEmail':label.includes('*')?'loginEmail':'email';else return null;
  return {key,root,label,id:'field-'+root.id.replace(/[^a-z0-9]/gi,'-')};
 }
 function input(key:FieldKey){return form.current?.querySelector<HTMLInputElement>(`input[data-field="${key}"]`)||null;}
 function validate(keys:FieldKey[]){let first:HTMLInputElement|null=null;for(const key of keys){const el=input(key);if(!el)continue;el.setCustomValidity('');if(!el.checkValidity()){first ||= el;continue;}const value=store.values[key];if(key==='contact'&&!validEmail(value.trim()))el.setCustomValidity('Enter the email you used at checkout.');if(key==='whatsapp'&&!validWhatsApp(value))el.setCustomValidity('Enter a valid Bangladesh WhatsApp number.');if(key==='confirmPassword'&&value!==store.values.password)el.setCustomValidity('The two passwords must match.');if(!el.checkValidity())first ||= el;}if(first){first.reportValidity();return false;}return true;}
 async function sendCode(){if(busy||!validate(['contact']))return;const email=store.values.contact.trim().toLowerCase();if(!validEmail(email)){input('contact')?.setCustomValidity('Enter the email you used at checkout.');input('contact')?.reportValidity();return;}setBusy(true);store.setValue('code','');try{const {error}=await supabase.auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:window.location.origin+'/account/orders'}});if(error)throw error;notice('Sign-in link sent. Check your email (and Spam).');go('/verify-code');}catch{notice('Could not send the email. Wait a minute and try again.');}finally{setBusy(false);}}
 async function verify(){if(busy||!validate(['code']))return;const email=store.values.contact.trim().toLowerCase();if(!validEmail(email)){go('/sign-in');return;}setBusy(true);try{const {error}=await supabase.auth.verifyOtp({email,token:store.values.code,type:'email'});if(error)throw error;store.setSignedIn(true);store.setValue('code','');go('/account/orders');}catch{input('code')?.setCustomValidity('That code is wrong or expired.');input('code')?.reportValidity();}finally{setBusy(false);}}
 async function resetPassword(){if(busy)return;const email=(store.values.resetEmail||'').trim();if(!validEmail(email)){if(kind==='checkEmail')go('/reset-password');else validate(['resetEmail']);return;}setBusy(true);try{const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/new-password'});if(error)throw error;notice('Password reset email requested. Check Inbox and Spam.');go('/check-email');}catch{notice('Could not send the reset link. Please try again later.');}finally{setBusy(false);}}
 async function updatePassword(){if(busy||!validate(['password','confirmPassword']))return;
  // A team invitation email (admin → Team & roles) opens this page signed in, with ?invite=1.
  const invited=new URLSearchParams(location.search).get('invite')==='1'&&!!(await supabase.auth.getSession()).data.session;
  if(!invited&&sessionStorage.getItem('5xtools-password-recovery')!=='true'){notice('Open the reset link from your email first.','/reset-password','Request reset link');return;}setBusy(true);try{const {error}=await supabase.auth.updateUser({password:store.values.password});if(error)throw error;sessionStorage.removeItem('5xtools-password-recovery');store.setValues(old=>({...old,password:'',confirmPassword:''}));await supabase.auth.signOut();if(invited){notice('Password set. Sign in to the admin with your email and this password.');window.location.assign('/pv-panel-bc4b658d/sign-in');return;}notice('Password updated. Sign in with your new password.');go('/auth');}catch{notice('Could not update your password. Request a fresh reset link.');}finally{setBusy(false);}}
 async function saveProfile(){if(busy||profileState!=='in'||!validate(['name','phone','whatsapp']))return;setBusy(true);try{const profile=await saveProfileData({data:{name:store.values.name,phone:store.values.phone,whatsapp:store.values.whatsapp}});store.setSavedProfile({...profile,loginEmail:profile.email});notice('Your profile has been saved to your account.');}catch{notice('Could not save your profile. Please try again.');}finally{setBusy(false);}}
 function verifyContact(){void saveProfile();}
 function submit(){if(kind==='signin')sendCode();else if(kind==='verify')verify();else if(kind==='reset')resetPassword();else if(kind==='newPassword')updatePassword();else if(kind==='settings'){const key=(document.activeElement as HTMLInputElement|null)?.dataset.field;if(key==='whatsapp'||key==='loginEmail')verifyContact();else saveProfile();}}
 type Action={label:string;to?:string;run?:()=>void;pressed?:boolean};
 function action(n:DesignNode):Action|null{const base=graph.text(n).replace(/\s+/g,' ').trim(),a=ancestors(n),header=a.some(p=>p.name==='Navigation / Desktop'||p.name==='Navigation / Mobile');
  if(n.asset&&n.name==='Icon / menu'&&header)return {label:'Open navigation menu',run:()=>store.setDialog({kind:'menu',title:'5xtools'})};
  if(n.asset&&n.name==='Icon / shopping-bag'&&header)return {label:'View bag',run:()=>store.setDialog({kind:'bag',title:'Your bag'})};
  if(n.asset&&n.name==='Icon / search'&&header)return {label:'Search products',to:'/shop'};
  if(n.asset&&n.name==='Icon / chevron-right'){const order=a.find(p=>p.component==='18:451');if(order){const orderId=graph.text(order).match(/TL-\d+/)?.[0];if(orderId)return {label:'Open order '+orderId,to:'/orders/'+orderId};}}
  const eligible=n.type==='TEXT'||buttons.has(n.component||'')||n.component==='18:466'||n.name.startsWith('Action /');if(!eligible){if(n.links?.[0]&&frameToPath[n.links[0]])return {label:base||n.name,to:frameToPath[n.links[0]]};return null;}
  if(base==='Send sign-in code')return {label:base,run:sendCode};
  if(base==='Verify & view my orders')return {label:base,run:verify};
  if(base==='Use another number or email')return {label:base,run:()=>{store.setValue('code','');go(intent==='contact'?'/account/settings':'/sign-in');}};
  if(base==='Didn’t receive it? Resend code')return {label:base,run:()=>{store.setValue('code','');sendCode();}};
  if(base==='Send reset link')return {label:base,run:resetPassword};
  if(base==='Resend reset link')return {label:base,run:resetPassword};
  if(base==='Update password')return {label:base,run:updatePassword};
  if(base==='Save changes')return {label:base,run:saveProfile};
  if(base==='Verify & save contact')return {label:base,run:verifyContact};
  if(base==='View account details'){const row=a.find(p=>p.component==='18:451'),orderId=row?graph.text(row).match(/TL-\d+/)?.[0]:'TL-1048';return {label:base,to:'/orders/'+orderId};}
  if(base==='Sign out')return {label:base,run:()=>{void supabase.auth.signOut().then(()=>{store.setSignedIn(false);store.setValue('code','');go('/sign-in');});}};
  if(['Sign in','Back to sign in','Remembered it? Back to sign in','Sign in to my orders'].includes(base))return {label:base,to:'/sign-in'};
  if(['My account','Overview'].includes(base))return {label:base,to:'/account'};
  if(['My orders','View all orders','Explore my orders'].includes(base))return {label:base,to:'/account/orders'};
  if(base==='Account settings')return {label:base,to:'/account/settings'};
  if((n.name==='Action / All orders'||n.name==='Action / Ready')&&['All orders','Ready'].includes(base))return {label:base,pressed:store.filter===base,run:()=>store.setFilter(base)};
  if(['Shop all','All products','Explore the store','5xtools'].includes(base))return {label:base,to:'/shop'};
  if(['AI Assistants','Design & Creative','Entertainment'].includes(base))return {label:base,to:'/shop?category='+encodeURIComponent(base)};
  if(['Get support','Get help','Contact support','Request a product'].includes(base))return {label:base,run:()=>base==='Request a product'?store.setDialog({kind:'support',title:base}):support.setSupportOpen(true)};
  if(base==='FAQs')return {label:base,run:()=>store.setDialog({kind:'faq',title:'A little clarity'})};
  if(base==='Privacy policy Terms of service Refund policy'||base==='Privacy · Terms · Refund policy')return {label:'Store policies',run:()=>store.setDialog({kind:'policy',title:'Store policies'})};
  if(n.links?.[0]&&frameToPath[n.links[0]])return {label:base||n.name,to:frameToPath[n.links[0]]};return null;
 }
 const heading={signin:'Your orders, one code away.',created:'No separate sign-up.',reset:'Forgot your password?',checkEmail:'A fresh start awaits.',overview:'Your upgrades, together.',orders:'All your good finds.',settings:'The details that make it yours.',newPassword:'Set a new password.',verify:'Check your messages.'}[kind];
 const primary=original.nodes.find(n=>n.text?.replace(/\s+/g,' ')===heading)?.id||original.nodes.filter(n=>n.type==='TEXT'&&n.text!=='5xtools'&&!/^\d+$/.test(n.text||'')).sort((a,b)=>Number(b.style.fontSize)-Number(a.style.fontSize))[0]?.id;
 function renderNode(n:DesignNode,insideAction=false):ReactNode{
  const style:CSSProperties={...n.style};if(n.id===frame)Object.assign(style,{position:'relative',transform:'none',margin:0});
  if(grow.taller.has(n.id))style.height=Number(style.height)+grow.extra;if(grow.moved.has(n.id)){const m=matrix(style);m[5]+=grow.extra;style.transform=`matrix(${m.join(',')})`;}
  if(panelNode&&n.id===panelNode.id)return <OrdersPanel key={n.id} view={kind as 'overview'|'orders'} style={style} compact={original.width<600} onHeight={setPanelH}/>;
  if(n.name.startsWith('Business footer / ')||n.name.startsWith('Store header / '))return <FooterSceneText key={n.id} node={n} style={style}/>;
  const f=n.type==='TEXT'?field(n):null;
  if(f&&n.id.endsWith(';5:422')){const key=f.key,parent=graph.byId.get(n.parent!);const type=key==='password'||key==='confirmPassword'?'password':['email','loginEmail','resetEmail','contact'].includes(key)?'email':['phone','whatsapp'].includes(key)?'tel':'text';
   return <input key={n.id} id={f.id} data-node-id={n.id} data-field={key} name={key} readOnly={kind==='settings'&&(key==='email'||key==='loginEmail')} aria-label={f.label} className="native-input" style={{...style,width:Number(parent?.style.width||300)-matrix(n.style)[4]-17,height:25,color:store.values[key]?'#242521':style.color}} value={store.values[key]} placeholder={key==='contact'?'you@example.com':n.text} required={key!=='phone'} type={type} autoComplete={key==='code'?'one-time-code':key==='name'?'name':key==='phone'||key==='whatsapp'?'tel':type==='password'?'new-password':type==='email'?'email':'username'} inputMode={key==='code'?'numeric':undefined} maxLength={key==='code'?6:undefined} minLength={type==='password'?8:key==='name'?2:undefined} pattern={key==='code'?'[0-9]{6}':key==='name'?'.*\\S.*':undefined} onChange={e=>{e.target.setCustomValidity('');store.setValue(key,key==='code'?e.target.value.replace(/\D/g,''):e.target.value);}}/>;
  }
  let label=n.text||'';if(COPY[label]&&!(f&&n.id.endsWith(';5:422')))label=COPY[label];if(CENTERED.has(n.text||'')){const parent=graph.byId.get(n.parent!);const m=matrix(style);m[4]=0;Object.assign(style,{transform:`matrix(${m.join(',')})`,width:Number(parent?.style.width),textAlign:'center'});}if(label==='Verify & save contact')label='Save contact details';if(label==='Verify a new number or email before it can access your order history.')label='Orders use your verified sign-in email. Contact numbers are for support only.';if(label.startsWith('Sent to ')&&store.values.contact)label='Sent to '+store.values.contact;if(label==='Showing all 3 orders'&&store.filter==='Ready')label='Showing 3 ready orders';
  const filterButton=n.name==='Action / All orders'||n.name==='Action / Ready';if(filterButton&&kind==='orders'){style.backgroundColor=graph.text(n)===store.filter?'var(--brand)':'transparent';style.boxShadow=graph.text(n)===store.filter?'none':'inset 0 0 0 1px #DEDFD7';}
  const filterParent=ancestors(n).find(p=>p.name==='Action / All orders'||p.name==='Action / Ready');if(n.type==='TEXT'&&filterParent&&kind==='orders')style.color=graph.text(filterParent)===store.filter?'white':'#242521';
  const act=insideAction?null:action(n),children=graph.children.get(n.id)||[];
  let content:ReactNode=n.asset?<img alt="" aria-hidden="true" draggable={false} src={original.assetRoot+n.asset} style={{display:'block',width:'100%',height:'100%'}}/>:n.type==='TEXT'?label:children.map(c=>renderNode(c,insideAction||!!act));
  if(n.type==='TEXT'&&n.style.whiteSpace==='pre'&&label===n.text)content=<FittedText width={Number(n.style.width)} text={label}>{content}</FittedText>;
  const props={'data-node-id':n.id,style,className:n.type==='TEXT'?'native-text':'native-box'};
  if(f&&n.id.endsWith(';5:420'))return <label key={n.id} {...props} htmlFor={f.id}>{content}</label>;
  if(act?.to)return <Link key={n.id} {...props} className="native-action" {...urlParts(act.to)} aria-label={act.label}>{content}</Link>;
  if(act?.run)return <button key={n.id} {...props} className="native-action" type="button" disabled={busy} aria-label={act.label} aria-pressed={act.pressed} onClick={act.run}>{content}</button>;
  if(n.type==='TEXT'){if(n.id===primary)return <h1 key={n.id} {...props}>{content}</h1>;if(Number(style.fontSize)>=24&&label!=='5xtools'&&!/^\d+$/.test(label))return <h2 key={n.id} {...props}>{content}</h2>;return <span key={n.id} {...props}>{content}</span>;}
  return <div key={n.id} {...props}>{content}</div>;
 }
 if(kind==='settings'&&profileState!=='in')return <main className="mx-auto min-h-screen max-w-xl px-5 py-16"><h1 className="text-3xl font-medium">{profileState==='loading'?'Loading your profile…':profileState==='out'?'Sign in to manage your profile':'Could not load your profile'}</h1><Button asChild className="mt-6"><Link to="/sign-in">Sign in</Link></Button></main>;
 return <main className="design-viewport account-native" ref={viewport} data-screen={frame} data-account-kind={kind} style={{maxWidth:original.width<600?original.width*1.5:original.width,height:(original.height+grow.extra)*scale}}><form ref={form} noValidate className="design-canvas" style={{width:original.width,height:original.height+grow.extra,transform:`scale(${scale})`}} onSubmit={e=>{e.preventDefault();submit();}}>{renderNode(graph.byId.get(frame)!)}</form></main>;
}
