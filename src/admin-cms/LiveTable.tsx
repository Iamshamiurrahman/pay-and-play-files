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

export function LiveTable({entity,onOpen,rows:override,actionLabel,limit,bulk,actions=false}:Props){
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
