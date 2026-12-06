// @ts-nocheck
// WordPress-style actions for admin tables: the same list feeds the "Bulk actions" bar (ticked rows) and the
// links that appear under a row's name on hover. Each action says which rows it applies to, the server
// action to run for a row, and (where it can be reversed) the action that undoes it.
import type {AdminAction} from '@/lib/admin-cms.functions';
import type {CMSRecord} from './store';

export type TableAction={
 key:string;label:string;
 /** Past tense for the notice: "3 coupons disabled." */
 done:string;
 /** Shown in red; asks first when it cannot be undone. */
 danger?:boolean;
 applies:(r:CMSRecord)=>boolean;
 action:(r:CMSRecord)=>AdminAction;
 undo?:(r:CMSRecord)=>AdminAction;
};

const status=(r:CMSRecord)=>r.cells[4]||'';
const withStatus=(entity:string,r:CMSRecord,value:string):AdminAction=>({type:'record.save',entity,id:r.id,cells:r.cells.slice(0,-1).map((c,i)=>i===4?value:c)});

/** Status choices for records kept in the admin documents: [status value, action label, past tense]. */
const STATUS:Record<string,[string,string,string][]>={
 coupons:[['Active','Enable','enabled'],['Disabled','Disable','disabled']],
 pages:[['Published','Publish','published'],['Draft','Move to draft','moved to draft']],
 faqs:[['Published','Publish','published'],['Draft','Move to draft','moved to draft']],
 policies:[['Published','Publish','published'],['Draft','Move to draft','moved to draft']],
 navigation:[['Published','Show','shown'],['Hidden','Hide','hidden']],
 tickets:[['Resolved','Mark resolved','marked resolved'],['Open','Reopen','reopened']],
 requests:[['Reviewed','Mark reviewed','marked reviewed'],['New','Mark as new','marked as new']],
};
/** Records that can be deleted with Undo (they go to the trash first). */
const TRASHABLE=new Set(['coupons','pages','faqs','policies','navigation','tickets','requests','media']);

export const NOUNS:Record<string,[string,string]>={
 products:['product','products'],categories:['category','categories'],stock:['account','accounts'],orders:['order','orders'],
 customers:['customer','customers'],payments:['payment','payments'],refunds:['refund request','refund requests'],coupons:['coupon','coupons'],
 pages:['page','pages'],faqs:['FAQ','FAQs'],policies:['policy','policies'],navigation:['link','links'],tickets:['ticket','tickets'],
 requests:['request','requests'],media:['image','images'],reports:['row','rows'],activity:['event','events'],team:['member','members'],
};
export const noun=(entity:string,n:number)=>{const [one,many]=NOUNS[entity]||['item','items'];return n+' '+(n===1?one:many);};

export function tableActions(entity:string):TableAction[]{
 if(entity==='products')return [
  {key:'show',label:'Show in store',done:'shown in the store',applies:r=>status(r)!=='Published',action:r=>({type:'product.visibility',id:r.id,active:true}),undo:r=>({type:'product.visibility',id:r.id,active:false})},
  {key:'hide',label:'Hide from store',done:'hidden from the store',applies:r=>status(r)==='Published',action:r=>({type:'product.visibility',id:r.id,active:false}),undo:r=>({type:'product.visibility',id:r.id,active:true})},
 ];
 if(entity==='orders')return [
  // Only never-paid orders; the server also waits an hour after a pending order is created.
  {key:'delete',label:'Delete',done:'moved to the trash',danger:true,applies:r=>['Awaiting payment','Cancelled','Test payment'].includes(status(r)),action:r=>({type:'order.trash',id:r.id}),undo:r=>({type:'order.restore',id:r.id})},
 ];
 if(entity==='categories')return [
  {key:'delete',label:'Delete',done:'deleted',danger:true,applies:r=>/^0 products/.test(r.cells[2]||''),action:r=>({type:'category.delete',id:r.id})},
 ];
 if(entity==='stock')return [
  {key:'retire',label:'Retire',done:'retired',applies:r=>status(r)==='Available',action:r=>({type:'stock.update',id:r.id,state:'Retired'}),undo:r=>({type:'stock.update',id:r.id,state:'Available'})},
  {key:'available',label:'Make available',done:'made available',applies:r=>status(r)==='Retired',action:r=>({type:'stock.update',id:r.id,state:'Available'}),undo:r=>({type:'stock.update',id:r.id,state:'Retired'})},
  {key:'delete',label:'Delete',done:'deleted',danger:true,applies:r=>status(r)!=='Assigned',action:r=>({type:'stock.remove',id:r.id})},
 ];
 const list:TableAction[]=(STATUS[entity]||[]).map(([value,label,done])=>({key:'status:'+value,label,done,applies:r=>status(r)!==value,action:r=>withStatus(entity,r,value),undo:r=>withStatus(entity,r,status(r))}));
 if(TRASHABLE.has(entity))list.push({key:'delete',label:'Delete',done:'deleted',danger:true,applies:()=>true,action:r=>({type:'record.remove',entity,id:r.id}),undo:r=>({type:'record.restore',entity,id:r.id})});
 return list;
}

/** Why an action skipped every selected row, e.g. "The selected coupons are already disabled." */
export function nothingToDo(entity:string,a:TableAction){
 if(a.key==='delete'&&entity==='categories')return 'Only empty categories can be deleted. Move or hide their products first.';
 if(a.key==='delete'&&entity==='orders')return 'Only unpaid, cancelled or test orders can be moved to the trash. Paid, refunded and delivered orders are kept for your records.';
 if(a.key==='delete'&&entity==='stock')return 'Accounts already delivered to an order stay in its history and cannot be deleted.';
 return `The selected ${NOUNS[entity]?.[1]||'items'} are already ${a.done.replace(/^(shown|hidden) .*/,'$1')}.`;
}
