// @ts-nocheck
// Live admin table. Works like a WordPress list table: tick rows for "Bulk actions", and hover a row for
// quick links under its name (Edit · Hide · Delete …). Deletes that can be undone show an Undo button.
import {useState,type ReactNode} from 'react';
import {Button,DataTable,StatusBadge,type TableColumn} from './components';
import {useCMS,exportCSV,type CMSRecord} from './store';
import {tableActions,noun,nothingToDo,type TableAction} from './tableActions';

type Props={entity:string;onOpen:(record:CMSRecord)=>void;rows?:CMSRecord[];actionLabel?:(r:CMSRecord)=>string;limit?:number;
 /** Replaces the standard bulk actions (Team & roles has its own). */
 bulk?:(records:CMSRecord[],clear:()=>void)=>ReactNode;
 /** Bulk actions and row links; off for small embedded tables (overview, picking stock for an order). */
 actions?:boolean};

/** Runs a table action on the rows it applies to and reports the result, with Undo when possible. */
function useRunAction(entity:string){
 const cms=useCMS();
 return async(a:TableAction,records:CMSRecord[])=>{
  const targets=records.filter(a.applies);
  if(!targets.length){cms.setNotice(nothingToDo(entity,a));return false;}
  const r=await cms.runMany(targets.map(a.action));
  if(!r.ok){cms.setNotice(r.error);return false;}
  const skipped=records.length-targets.length;
  const undo=a.undo?{label:'Undo',run:()=>void cms.runMany(targets.map(a.undo!)).then(u=>cms.setNotice(u.failed?u.error:'Undone.'))}:null;
  cms.setNotice(`${noun(entity,r.ok)} ${a.done}.`+(r.failed?` ${r.failed} could not be changed: ${r.error}`:'')+(skipped?` ${skipped} skipped (already done or not allowed).`:''),undo);
  return true;
 };
}

function BulkBar({entity,records,clear}:{entity:string;records:CMSRecord[];clear:()=>void}){
 const cms=useCMS(),run=useRunAction(entity),actions=tableActions(entity),[choice,setChoice]=useState(''),[confirm,setConfirm]=useState(false);
 const picked=actions.find(a=>a.key===choice);
 async function apply(){
  if(choice==='export'){exportCSV({headers:cms.state.datasets[entity]?.headers||[],rows:records},entity+'-selected');return;}
  if(!picked)return;
  if(picked.danger&&!picked.undo&&!confirm){setConfirm(true);return;}
  setConfirm(false);
  if(await run(picked,records)){clear();setChoice('');}
 }
 return <>
  <select value={choice} disabled={cms.busy} onChange={e=>{setChoice(e.target.value);setConfirm(false);}} aria-label="Bulk actions">
   <option value="">Bulk actions</option>
   {actions.map(a=><option key={a.key} value={a.key}>{a.key==='delete'&&a.undo?'Move to trash':a.label}</option>)}
   <option value="export">Export selected (CSV)</option>
  </select>
  {!confirm
   ?<Button density="admin" variant="secondary" disabled={!choice||cms.busy} onClick={()=>void apply()}>{cms.busy?'Working…':'Apply'}</Button>
   :<><span>{picked?.label} {noun(entity,records.length)}? This cannot be undone.</span>
     <Button density="admin" variant="primary" disabled={cms.busy} onClick={()=>void apply()}>{cms.busy?'Working…':'Yes, '+picked?.label.toLowerCase()}</Button>
     <Button density="admin" variant="ghost" onClick={()=>setConfirm(false)}>Cancel</Button></>}
 </>;
}

function RowLinks({entity,record,open,openLabel}:{entity:string;record:CMSRecord;open:()=>void;openLabel:string}){
 const cms=useCMS(),run=useRunAction(entity),[asking,setAsking]=useState<TableAction|null>(null);
 const links=tableActions(entity).filter(a=>a.applies(record));
 if(asking)return <div className="five-row-actions is-open" role="group" aria-label="Confirm">
  <span>{asking.label} this {noun(entity,1).replace(/^1 /,'')}? Cannot be undone.</span>
  <button type="button" className="is-danger" disabled={cms.busy} onClick={()=>void run(asking,[record]).then(()=>setAsking(null))}>Yes</button>
  <button type="button" onClick={()=>setAsking(null)}>No</button></div>;
 return <div className="five-row-actions" role="group" aria-label={'Actions for '+(record.cells[0]||'').split('\n')[0]}>
  <button type="button" onClick={open}>{openLabel}</button>
  {links.map(a=><button key={a.key} type="button" className={a.danger?'is-danger':undefined} disabled={cms.busy}
   onClick={()=>{if(a.danger&&!a.undo)setAsking(a);else void run(a,[record]);}}>{a.key==='delete'&&a.undo?'Trash':a.label}</button>)}
 </div>;
}

type TrashRow={id:string;cells:string[]};
/** WordPress-style trash for one table: Restore or Delete permanently, one at a time or in bulk. */
export function TrashTable({entity}:{entity:string}){
 const cms=useCMS(),[confirm,setConfirm]=useState<string[]|null>(null);
 const items=(cms.snap.trash||[]).filter(t=>t.entity===entity);
 const restoreOf=(id:string)=>entity==='orders'?{type:'order.restore',id}:{type:'record.restore',entity,id};
 async function restore(ids:string[],clear?:()=>void){const r=await cms.runMany(ids.map(restoreOf));if(r.ok){clear?.();cms.setNotice(`${noun(entity,r.ok)} restored.`+(r.failed?' '+r.error:''));}else cms.setNotice(r.error);}
 async function purge(ids:string[],clear?:()=>void){const r=await cms.runMany(ids.map(id=>({type:'trash.purge',entity,id})));setConfirm(null);if(r.ok){clear?.();cms.setNotice(`${noun(entity,r.ok)} deleted permanently.`);}else cms.setNotice(r.error);}
 if(!items.length)return <p className="cms-muted" style={{padding:'24px 16px'}}>The trash is empty. Items you move to the trash stay here for 30 days.</p>;
 const rows:TrashRow[]=items.map(t=>({id:t.id,cells:[t.label,t.at,t.by]}));
 const columns:TableColumn<TrashRow>[]=[
  {key:'0',label:'Item',sortValue:r=>r.cells[0],render:r=><div className="five-row-main"><span className="five-row-title" style={{cursor:'default'}}>{r.cells[0]}</span>
   {confirm?.length===1&&confirm[0]===r.id
    ?<div className="five-row-actions is-open"><span>Delete permanently? This cannot be undone.</span><button type="button" className="is-danger" disabled={cms.busy} onClick={()=>void purge([r.id])}>Yes</button><button type="button" onClick={()=>setConfirm(null)}>No</button></div>
    :<div className="five-row-actions"><button type="button" disabled={cms.busy} onClick={()=>void restore([r.id])}>Restore</button><button type="button" className="is-danger" disabled={cms.busy} onClick={()=>setConfirm([r.id])}>Delete permanently</button></div>}</div>},
  {key:'1',label:'Moved to trash',sortValue:r=>r.cells[1],render:r=>r.cells[1]},
  {key:'2',label:'By',sortValue:r=>r.cells[2],render:r=>r.cells[2]},
 ];
 return <><div className="five-trash-note">Items in the trash are deleted for good after 30 days.
   {confirm&&confirm.length>1
    ?<><span>Empty the trash ({noun(entity,confirm.length)})? This cannot be undone.</span><Button density="admin" variant="primary" disabled={cms.busy} onClick={()=>void purge(confirm)}>Yes, empty trash</Button><Button density="admin" variant="ghost" onClick={()=>setConfirm(null)}>Cancel</Button></>
    :<Button density="admin" variant="secondary" className="five-bulk-danger" disabled={cms.busy} onClick={()=>setConfirm(items.length>1?items.map(t=>t.id):[items[0].id])}>Empty trash</Button>}</div>
  <DataTable rows={rows} columns={columns} pageSize={10} caption={entity+' trash'} bulk={(ids,clear)=><>
   <Button density="admin" variant="secondary" disabled={cms.busy} onClick={()=>void restore(ids,clear)}>Restore</Button>
   <Button density="admin" variant="secondary" className="five-bulk-danger" disabled={cms.busy} onClick={()=>void purge(ids,clear)}>Delete permanently</Button></>}/></>;
}

export function LiveTable(props:Props){
 const cms=useCMS(),[view,setView]=useState<'all'|'trash'>('all');
 const trashCount=props.actions?(cms.snap.trash||[]).filter(t=>t.entity===props.entity).length:0;
 const total=cms.state.datasets[props.entity]?.rows.length??0;
 if(!trashCount&&view==='all')return <Table {...props}/>;
 return <div>
  <nav className="five-subsubsub" aria-label="Show">
   <button type="button" aria-current={view==='all'?'true':undefined} onClick={()=>setView('all')}>All <span>({total})</span></button>
   <button type="button" aria-current={view==='trash'?'true':undefined} onClick={()=>setView('trash')}>Trash <span>({trashCount})</span></button>
  </nav>
  {view==='trash'?<TrashTable entity={props.entity}/>:<Table {...props}/>}
 </div>;
}

export function Table({entity,onOpen,rows:override,actionLabel,limit,bulk,actions=false}:Props){
 const cms=useCMS(),data=cms.state.datasets[entity];
 if(!data)return null;
 const last=data.headers.length-1;
 const columns:TableColumn<CMSRecord>[]=data.headers.map((label,index)=>({key:String(index),label,
  sortValue:index===last?undefined:r=>{const raw=r.cells[index]||'';return /^৳/.test(raw)?Number(raw.replace(/[^\d.]/g,'')):raw;},
  render:r=>index===last?<Button density="admin" variant="ghost" onClick={()=>onOpen(r)}>{actionLabel?.(r)||r.cells[index]||'Edit'}</Button>
   :index===4?<StatusBadge status={r.cells[index]||'Draft'}/>
   :index===0&&actions?<div className="five-row-main"><button type="button" className="five-row-title" onClick={()=>onOpen(r)}>{r.cells[0]}</button><RowLinks entity={entity} record={r} open={()=>onOpen(r)} openLabel={actionLabel?.(r)||r.cells[last]||'Edit'}/></div>
   :<span style={{whiteSpace:'pre-line'}}>{r.cells[index]}</span>}));
 let rows=(override||data.rows).filter(r=>r.cells.join(' ').toLowerCase().includes(cms.search.toLowerCase()));
 if(limit)rows=rows.slice(0,limit);
 if(!rows.length)return <p className="cms-muted" style={{padding:'24px 16px'}}>{cms.query.isLoading?'Loading…':cms.search?'No records match your search.':'No records yet.'}</p>;
 const bar=bulk?(ids,clear)=>bulk(rows.filter(r=>ids.includes(r.id)),clear)
  :actions?(ids,clear)=><BulkBar entity={entity} records={rows.filter(r=>ids.includes(r.id))} clear={clear}/>:undefined;
 return <DataTable rows={rows} columns={columns} pageSize={limit||Math.max(5,Math.min(11,rows.length))} caption={entity+' records'} bulk={bar}/>;
}
