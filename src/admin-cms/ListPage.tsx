// @ts-nocheck
// One list page for every admin list, like a WordPress "All posts" screen, drawn with the Figma admin parts:
// title with "Add new", summary cards, "All (12) | Published (9) | Draft (3) | Trash (1)", search, and the
// live table with bulk actions and row links. Each list only differs by the settings in LISTS below.
import {useMemo,useState} from 'react';
import {useNavigate} from '@tanstack/react-router';
import {Search} from 'lucide-react';
import {Button,StatCard} from './components';
import {screenByNumber,entityEditor,type Screen} from './config';
import {useCMS,exportCSV,type CMSRecord} from './store';
import {bindings} from './bindings';
import {Table,TrashTable} from './LiveTable';

type Stat={key:string;label:string;description:string};
type Head={label:string;primary?:boolean;run:(ctx:{go:(n:number)=>void;cms:ReturnType<typeof useCMS>;entity:string})=>void};
type ListConfig={entity:string;description:string;search:string;stats?:Stat[];actions?:Head[];
 /** Rename a status in the filter row (coupons save "Draft" for a disabled coupon). */
 statusLabel?:Record<string,string>};

const exportAll:Head={label:'Export CSV',run:({cms,entity})=>{const d=cms.state.datasets[entity];if(d)exportCSV(d,entity);}};
const addNew=(label:string,entity:string,screen:number):Head=>({label,primary:true,run:({go,cms})=>{cms.select(entity,'new');go(screen);}});

export const LISTS:Record<number,ListConfig>={
 2:{entity:'products',description:'Manage your catalogue, plan options and storefront visibility.',search:'Search products…',actions:[exportAll,{label:'Add product',primary:true,run:({go})=>go(4)}],statusLabel:{Hidden:'Hidden from store',Published:'Published'}},
 6:{entity:'categories',description:'Keep products organised and make the storefront easy to explore.',search:'Search categories…',actions:[addNew('Add category','categories',7)]},
 8:{entity:'stock',description:'One account record becomes one copyable delivery box for the buyer.',search:'Search stock or product…',
  stats:[{key:'AVAILABLE',label:'Available',description:'Ready for paid orders'},{key:'ASSIGNED',label:'Assigned',description:'Linked to order history'},{key:'RESERVED',label:'Retired',description:'Not used for delivery'},{key:'LOW STOCK PLANS',label:'Out of stock',description:'Live products with no account'}],
  actions:[exportAll,{label:'Bulk import',run:({go})=>go(10)},{label:'Add accounts',primary:true,run:({go})=>go(9)}]},
 12:{entity:'orders',description:'Review payment, assign stock and keep every delivery linked to its buyer.',search:'Search order or customer…',
  stats:[{key:'TOTAL ORDERS',label:'Total orders',description:'All time'},{key:'AWAITING DELIVERY',label:'Awaiting delivery',description:'Paid and ready to assign'},{key:'PAYMENT PENDING',label:'Payment pending',description:'No account delivered'},{key:'REFUND REQUESTS',label:'Refund requests',description:'Needs a decision'}],
  actions:[exportAll]},
 17:{entity:'customers',description:'Find purchase history, account status and support context.',search:'Search name or email…',actions:[exportAll]},
 19:{entity:'payments',description:'Monitor transaction state and the orders connected to each payment.',search:'Search transaction or customer…',
  stats:[{key:'COLLECTED',label:'Collected',description:'Paid orders, all time'},{key:'PENDING',label:'Pending',description:'Waiting for payment'},{key:'FAILED',label:'Cancelled',description:'No account released'},{key:'REFUNDED',label:'Refunded',description:'Returned to buyers'}],
  actions:[exportAll]},
 21:{entity:'refunds',description:'Review the order, delivery history and the customer’s reason.',search:'Search request or customer…',actions:[exportAll]},
 23:{entity:'coupons',description:'Manage discounts, date ranges, usage limits and eligible products.',search:'Search coupons…',actions:[addNew('Create coupon','coupons',24)],statusLabel:{Draft:'Disabled'}},
 25:{entity:'pages',description:'Edit content, control visibility and manage what appears on the storefront.',search:'Search pages…',actions:[{label:'Edit homepage',primary:true,run:({go})=>go(26)}]},
 34:{entity:'tickets',description:'Give each customer a clear next step with their order in context.',search:'Search tickets…'},
 44:{entity:'activity',description:'Follow the changes made to products, stock, orders, content and settings.',search:'Search activity…',actions:[exportAll]},
};

export function ListPage({screen}:{screen:Screen}){
 const cfg=LISTS[screen.number],{entity}=cfg,n=screen.number;
 const cms=useCMS(),navigate=useNavigate(),snap=cms.snap,data=cms.state.datasets[entity];
 const [view,setView]=useState('all');
 const go=(to:number)=>{cms.setSearch('');void navigate({to:'/pv-panel-bc4b658d/$slug',params:{slug:screenByNumber(to).slug}});};
 const metrics=useMemo(()=>cfg.stats?bindings(n,snap,cms.state.selected).metrics:{},[cfg.stats,n,snap,cms.state.selected]);
 const rows:CMSRecord[]=data?.rows||[];
 const statuses=useMemo(()=>{const m=new Map<string,number>();for(const r of rows){const s=r.cells[4]||'—';m.set(s,(m.get(s)||0)+1);}return [...m];},[rows]);
 const trashCount=(snap.trash||[]).filter(t=>t.entity===entity).length;
 const shown=view==='all'||view==='trash'?rows:rows.filter(r=>(r.cells[4]||'—')===view);
 const label=(s:string)=>cfg.statusLabel?.[s]||s;

 function openRecord(r:CMSRecord){
  cms.select(entity,r.id);
  if(entity==='orders'){const d=snap.deliveries?.[r.id];go(d?(d.history.length>1?52:16):13);return;}
  if(entity==='stock'){go(r.cells[4]==='Assigned'?54:51);return;}
  if(entity==='pages'){if(r.cells[1]==='/'){go(26);return;}window.open(r.cells[1],'_blank','noopener');return;}
  if(['activity','team','navigation'].includes(entity)){cms.setDialog('records:'+entity);return;}
  const target=entityEditor[entity];if(target&&target!==n){go(target);return;}
  cms.setDialog('records:'+entity);
 }

 if(cms.query.isLoading)return <main className="cms-loading" role="status">Loading store data…</main>;
 if(cms.query.error&&!cms.query.data)return <main className="cms-loading" role="alert">Could not load store data. <button type="button" onClick={()=>void cms.query.refetch()}>Try again</button></main>;
 return <main className="adm-page">
  <header className="adm-page-head">
   <div><h1>{screen.label}</h1><p>{cfg.description}</p></div>
   {!!cfg.actions?.length&&<div className="adm-page-actions">{cfg.actions.map(a=><Button key={a.label} density="admin" variant={a.primary?'primary':'secondary'} onClick={()=>a.run({go,cms,entity})}>{a.label}</Button>)}</div>}
  </header>
  {cfg.stats&&<section className="adm-stats" aria-label="Summary">{cfg.stats.map(s=><StatCard key={s.key} density="admin" label={s.label.toUpperCase()} value={metrics[s.key]??'0'} description={s.description}/>)}</section>}
  <section className="adm-panel">
   <div className="adm-toolbar">
    <nav className="five-subsubsub adm-views" aria-label="Filter by status">
     <button type="button" aria-current={view==='all'?'true':undefined} onClick={()=>setView('all')}>All <span>({rows.length})</span></button>
     {statuses.length>1&&statuses.map(([s,c])=><button key={s} type="button" aria-current={view===s?'true':undefined} onClick={()=>setView(s)}>{label(s)} <span>({c})</span></button>)}
     {trashCount>0&&<button type="button" aria-current={view==='trash'?'true':undefined} onClick={()=>setView('trash')}>Trash <span>({trashCount})</span></button>}
    </nav>
    {view!=='trash'&&<label className="adm-search"><Search size={16} aria-hidden/><input type="search" placeholder={cfg.search} aria-label={cfg.search.replace('…','')} value={cms.search} onChange={e=>cms.setSearch(e.target.value)}/></label>}
   </div>
   {view==='trash'?<TrashTable entity={entity}/>:<Table entity={entity} rows={shown} onOpen={openRecord} actions/>}
  </section>
 </main>;
}
