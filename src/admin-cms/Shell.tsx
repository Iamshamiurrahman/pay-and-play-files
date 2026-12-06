// @ts-nocheck
// Admin layout: one real sidebar for every admin screen (Figma "Admin sidebar" design), like the WordPress
// admin menu. It stays in place while the page scrolls, shows live counts, dims what the member's role
// cannot open, and becomes a slide-in menu on tablets and phones.
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {useNavigate,useRouterState} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import {ChevronDown,Menu,X} from 'lucide-react';
import {supabase} from '@/integrations/supabase/client';
import {can,SIDEBAR_AREA} from '@/lib/admin-roles';
import {adminGroups,SidebarItem} from './components';
import {screens,sidebarRoutes,entityForScreen} from './config';
import {useCMS} from './store';

/** Figma screens inside the shell draw only their workspace (the shell draws the sidebar). */
export const ShellContext=createContext(false);
export const useInShell=()=>useContext(ShellContext);

const ENTITY_MENU:Record<string,string>={products:'Products',plans:'Products',categories:'Categories',stock:'Account stock',orders:'Orders',customers:'Customers',payments:'Payments',refunds:'Refunds',coupons:'Coupons',pages:'Pages',navigation:'Navigation',media:'Media library',faqs:'FAQs & policies',policies:'FAQs & policies',tickets:'Support',requests:'Product requests',reports:'Reports',settings:'Settings',rules:'Settings',notifications:'Settings',team:'Team & roles',roles:'Team & roles',activity:'Activity log'};
/** The menu item a screen belongs to (Product editor → Products). */
export function menuFor(n:number){if(n===1)return 'Overview';if([38,39,40,41].includes(n))return 'Settings';if([42,43].includes(n))return 'Team & roles';if([49,50,51,52,54].includes(n))return n===51||n===54?'Account stock':'Orders';if(n===53)return 'Products';if([26,27].includes(n))return 'Pages';return ENTITY_MENU[entityForScreen[n]]||'';}

export function AdminShell({children}:{children:ReactNode}){
 const cms=useCMS(),navigate=useNavigate(),qc=useQueryClient(),path=useRouterState({select:s=>s.location.pathname});
 const slug=path.split('/').pop()||'overview',screen=screens.find(s=>s.slug===slug),active=screen?menuFor(screen.number):'Overview';
 const [open,setOpen]=useState(false);
 useEffect(()=>{setOpen(false);},[path]);
 useEffect(()=>{if(!open)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k);},[open]);
 const s=cms.snap.stats||{},me=cms.snap.me,role=me?.role;
 const counts:Record<string,number|undefined>={'Products':s.products,'Account stock':s.availableStock,'Orders':s.awaitingDelivery,'Refunds':s.refundsOpen,'Support':s.openTickets};
 async function signOut(){await qc.cancelQueries();qc.clear();const {error}=await supabase.auth.signOut();if(error){cms.setNotice('Sign out failed. Please try again.');return;}await navigate({to:'/pv-panel-bc4b658d/sign-in',replace:true});}
 const go=(label:string)=>{const n=sidebarRoutes[label];const target=screens.find(x=>x.number===n);if(target){cms.setSearch('');void navigate({to:'/pv-panel-bc4b658d/$slug',params:{slug:target.slug}});}};
 return <ShellContext.Provider value={true}><div className={'adm-shell'+(open?' is-open':'')}>
  <header className="adm-mobile-bar"><button type="button" className="adm-menu-button" aria-expanded={open} aria-controls="adm-sidebar" onClick={()=>setOpen(o=>!o)}>{open?<X size={18}/>:<Menu size={18}/>}<span>{open?'Close':'Menu'}</span></button><strong>{screen?.label||'Admin'}</strong></header>
  {open&&<button type="button" className="adm-scrim" aria-label="Close menu" onClick={()=>setOpen(false)}/>}
  <aside id="adm-sidebar" className="five-admin-sidebar adm-sidebar" aria-label="Admin menu">
   <div className="five-admin-brand"><strong>5xtools</strong><span>CMS</span></div>
   <a className="five-store-switch" href="/" target="_blank" rel="noopener">5xtools store<ChevronDown size={16} style={{transform:'rotate(-90deg)'}}/></a>
   <nav aria-label="Administration">{adminGroups.map(group=><section key={group.label}><h2>{group.label}</h2>{group.items.map(item=>{
    const area=SIDEBAR_AREA[item.label],locked=!!(role&&area&&!can(role,area));
    return <SidebarItem key={item.label} icon={<item.icon size={18}/>} active={active===item.label} count={counts[item.label]||undefined} onClick={()=>go(item.label)}>
     <span style={locked?{opacity:.45}:undefined} title={locked?'Not part of your role':undefined}>{item.label}</span></SidebarItem>;})}</section>)}</nav>
   <div className="five-admin-user"><span>{(me?.email||'AD').slice(0,2).toUpperCase()}</span><div style={{minWidth:0}}><span className="adm-user-email">{me?.email||'Store admin'}</span><small>{role?role+' access':'Admin'}</small></div></div>
   <button type="button" className="five-signout" onClick={()=>void signOut()}>Sign out</button>
  </aside>
  <div className="adm-main">{children}</div>
 </div></ShellContext.Provider>;
}
