// @ts-nocheck
// Team & roles: actions for the ticked members (change role, remove access), shown above the table.
import {useState} from 'react';
import {Button} from './components';
import {useCMS,type CMSRecord} from './store';
import {REMOVE_ACCESS,ROLES} from '@/lib/admin-roles';

export function TeamBulk({records,clear}:{records:CMSRecord[];clear:()=>void}){
 const cms=useCMS(),[role,setRole]=useState(''),[confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false);
 const me=(cms.snap.me?.email||'').toLowerCase();
 async function apply(next:string){
  setBusy(true);const done:string[]=[],failed:string[]=[];
  for(const r of records){const email=(r.cells[1]||'').trim().toLowerCase();if(!email)continue;
   const out=await cms.run({type:'team.invite',name:r.cells[0]||email,email,role:next});
   (out?done:failed).push(email);}
  setBusy(false);setConfirm(false);setRole('');
  if(!failed.length){clear();cms.setNotice(next===REMOVE_ACCESS?`Removed: ${done.join(', ')}.`:`Role set to ${next} for ${done.join(', ')}. Anyone without an account gets an invitation email.`);}
  // On failure the server's reason is already shown as the notice (for example "The store needs at least one owner.").
 }
 const self=records.some(r=>(r.cells[1]||'').toLowerCase()===me);
 return <>
  <label style={{display:'flex',alignItems:'center',gap:8}}>Change role to
   <select value={role} disabled={busy} onChange={e=>setRole(e.target.value)} aria-label="New role for selected members"><option value="">Choose…</option>{ROLES.map(r=><option key={r}>{r}</option>)}</select></label>
  <Button density="admin" variant="secondary" disabled={!role||busy} onClick={()=>void apply(role)}>{busy&&!confirm?'Saving…':'Apply'}</Button>
  <span aria-hidden style={{width:1,height:24,background:'#e6d5cb'}}/>
  {!confirm
   ?<Button density="admin" variant="secondary" className="five-bulk-danger" disabled={busy||self} title={self?'You cannot remove your own access':undefined} onClick={()=>setConfirm(true)}>Remove access</Button>
   :<><span>Remove {records.length===1?records[0].cells[0]||records[0].cells[1]:`${records.length} members`} from the team?</span>
     <Button density="admin" variant="primary" disabled={busy} onClick={()=>void apply(REMOVE_ACCESS)}>{busy?'Removing…':'Yes, remove'}</Button>
     <Button density="admin" variant="ghost" disabled={busy} onClick={()=>setConfirm(false)}>Cancel</Button></>}
 </>;
}
