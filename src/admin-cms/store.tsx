// @ts-nocheck
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import seeds from './seed-records.json';
import forms from './forms.json';
export type CMSRecord={id:string;cells:string[]};
export type Dataset={headers:string[];rows:CMSRecord[]};
export type FieldSpec={id:string;label:string;value:string;textarea:boolean};
export const formSpecs=forms as Record<string,FieldSpec[]>;
export const demoPassword='5x-demo-2026';
export const initialStockAvailable=seeds.stock.rows.filter(r=>r.cells[4]==='Available').length;
export const KEY='5xtools-admin-cms-v1';
export type CMSState={version:1;datasets:Record<string,Dataset>;drafts:Record<string,Record<string,string>>;settings:Record<string,boolean>;selected:Record<string,string>;session:boolean;verified:boolean;delivered:boolean;replaced:boolean;published:boolean;uploads:{id:string;name:string;url:string;type:string}[];audit:{id:string;action:string;time:string}[];sections:string[];role:string;deliveries:Record<string,{current:string;history:string[]}>};
function initial():CMSState{return {version:1,datasets:structuredClone(seeds),drafts:{},settings:{},selected:{products:'PRD-001',stock:'ACC-026',orders:'TL-1049'},session:true,verified:true,delivered:false,replaced:false,published:false,uploads:[],audit:[],sections:['Hero','Brand strip','Featured products','Collections','How it works','FAQ block','Request CTA'],role:'Owner',deliveries:{'TL-1048':{current:`Email: demo@example.com\nPassword: ${demoPassword}\nLogin: canva.com/login`,history:[`Email: demo@example.com\nPassword: ${demoPassword}\nLogin: canva.com/login`]}}};}
function restore(){try{const raw=JSON.parse(localStorage.getItem(KEY)||'null');return raw?.version===1?{...initial(),...raw}:initial();}catch{return initial();}}
function useCMSValue(){const [state,setState]=useState<CMSState>(restore),[notice,setNotice]=useState(''),[dialog,setDialog]=useState<string|null>(null),[search,setSearch]=useState('');useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{setNotice('Browser storage is full. Export your records before refreshing.');}},[state]);
 const update=(recipe:(prev:CMSState)=>CMSState)=>setState(recipe);
 function audit(action:string){setState(s=>({...s,audit:[{id:crypto.randomUUID(),action,time:new Date().toISOString()},...s.audit]}));}
 function draft(group:string,label:string,value:string){setState(s=>({...s,drafts:{...s.drafts,[group]:{...s.drafts[group],[label]:value}}}));}
 function toggle(key:string,value:boolean){setState(s=>({...s,settings:{...s.settings,[key]:value}}));}
 function select(entity:string,id:string){setState(s=>({...s,selected:{...s.selected,[entity]:id}}));}
 function upsert(entity:string,record:CMSRecord,headers?:string[]){setState(s=>{const old=s.datasets[entity]||{headers:headers||['Name','Details','Plan','Amount','Status','Manage'],rows:[]},exists=old.rows.some(r=>r.id===record.id);const datasets={...s.datasets,[entity]:{...old,rows:exists?old.rows.map(r=>r.id===record.id?record:r):[record,...old.rows]}};if(entity==='products'&&datasets.categories)datasets.categories={...datasets.categories,rows:datasets.categories.rows.map(category=>({...category,cells:category.cells.map((v,i)=>i===2?datasets.products.rows.filter(product=>product.cells[1]===category.cells[0]&&product.cells[4]!=='Archived').length+' products':v)}))};return {...s,datasets};});audit(`${entity}: saved ${record.id}`);}
 function remove(entity:string,id:string){setState(s=>({...s,datasets:{...s.datasets,[entity]:{...s.datasets[entity],rows:s.datasets[entity].rows.filter(r=>r.id!==id)}}}));audit(`${entity}: removed ${id}`);}
 function reset(){setState(initial());setSearch('');setNotice('Demo data reset.');}
 function deliver(replacement=false,credential?:string,stockId='ACC-026'){if(!replacement&&state.delivered){setNotice('This order already has a delivered account.');return false;}const record=state.datasets.stock.rows.find(r=>r.id===stockId);if(!replacement&&record&&record.cells[4]!=='Available'){setNotice('Choose an available account.');return false;}const orderId=replacement?'TL-1048':'TL-1049',details=credential||`Email: new.gpt@example.com\nPassword: ${demoPassword}\nLogin: chatgpt.com`;setState(s=>{const ds=structuredClone(s.datasets),stock=ds.stock?.rows.find(r=>r.id===stockId);if(stock)stock.cells[4]='Assigned';const order=ds.orders?.rows.find(r=>r.id===orderId);if(order)order.cells[4]='Delivered';const previous=s.deliveries[orderId];return {...s,datasets:ds,delivered:replacement?s.delivered:true,replaced:replacement||s.replaced,deliveries:{...s.deliveries,[orderId]:{current:details,history:[...(previous?.history||[]),details]}}};});audit(replacement?'Replacement delivered; original history retained':stockId+' assigned and delivered to TL-1049');return true;}

 return {state,update,notice,setNotice,dialog,setDialog,search,setSearch,draft,toggle,select,upsert,remove,reset,deliver,audit};
}
const CMSContext=createContext<ReturnType<typeof useCMSValue>|null>(null);
export function CMSProvider({children}:{children:ReactNode}){return <CMSContext.Provider value={useCMSValue()}>{children}</CMSContext.Provider>;}
export function useCMS(){const value=useContext(CMSContext);if(!value)throw new Error('CMSProvider is required');return value;}
export function draftGroup(number:number,selected:string){if([3,53].includes(number))return 'product:'+selected;if(number===4)return 'new-product';if(number===9)return 'add-stock';if(number===14)return 'deliver-order:TL-1049';if(number===50)return 'replace-order:TL-1048';if([26,27].includes(number))return 'homepage';return 'screen:'+number+':'+selected;}
export function unmask(value:string){return value.replace(/(Password:\s*)[•…]+/gi,'$1'+demoPassword);}
export function mask(value:string){return value.replace(/(Password:\s*)[^\n]+/gi,'$1••••••••••••');}
export function exportCSV(dataset:Dataset,name:string){const escape=(s:string)=>'"'+s.replace(/"/g,'""')+'"';const csv=[dataset.headers,...dataset.rows.map(r=>r.cells)].map(row=>row.map(escape).join(',')).join('\r\n'),url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'}));const link=document.createElement('a');link.href=url;link.download='5xtools-'+name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
export function parseCSV(text:string){const rows:string[][]=[];let row:string[]=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}else cell+=c;}row.push(cell);if(row.some(v=>v.trim()))rows.push(row);if(quoted)throw new Error('Unclosed quotation mark in CSV.');return rows;}
