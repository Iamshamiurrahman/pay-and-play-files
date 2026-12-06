// @ts-nocheck
// Admin CMS state. Records come from the server (getAdminSnapshot) and every change goes through
// runAdminAction; only unsaved form drafts, the current selection and search live in the browser (in memory).
import {createContext,useCallback,useContext,useMemo,useState,type ReactNode} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {getAdminSnapshot,runAdminAction,type AdminAction} from '@/lib/admin-cms.functions';
import {customerMessage} from '@/lib/paystation';
import forms from './forms.json';
export type CMSRecord={id:string;cells:string[];data?:Record<string,string>};
export type Dataset={headers:string[];rows:CMSRecord[]};
export type FieldSpec={id:string;label:string;value:string;textarea:boolean};
export const formSpecs=forms as Record<string,FieldSpec[]>;
export const SNAPSHOT_KEY=['admin','cms-snapshot'];
const emptySnapshot={trash:[],datasets:{},stats:{weeks:[0,0,0,0,0,0]},products:[],categories:[],orders:[],stock:[],deliveries:{},notes:{},ui:{settings:{},sections:[],fields:{}},settings:null};

function useCMSValue(remote=true){
 const qc=useQueryClient(),load=useServerFn(getAdminSnapshot),call=useServerFn(runAdminAction);
 const query=useQuery({queryKey:SNAPSHOT_KEY,queryFn:()=>load(),staleTime:15_000,refetchOnWindowFocus:true,enabled:remote,retry:1});
 const snap=query.data||emptySnapshot;
 const [drafts,setDrafts]=useState<Record<string,Record<string,string>>>({}),[selected,setSelected]=useState<Record<string,string>>({}),[localSettings,setLocalSettings]=useState<Record<string,boolean>>({});
 const [notice,setNoticeText]=useState(''),[undo,setUndo]=useState<null|{label:string;run:()=>void}>(null),[dialog,setDialog]=useState<string|null>(null),[search,setSearch]=useState(''),[busy,setBusy]=useState(false);
 const state=useMemo(()=>({datasets:snap.datasets,drafts,selected,settings:{...snap.ui.settings,...localSettings},sections:snap.ui.sections,published:!!snap.ui.publishedAt,deliveries:snap.deliveries,role:snap.me?.role??'Owner'}),[snap,drafts,selected,localSettings]);
 const refresh=useCallback(()=>qc.invalidateQueries({queryKey:SNAPSHOT_KEY}),[qc]);
 /** Shows a message; with `undoAction` the message gets an Undo button (like WordPress "Moved to the Trash. Undo"). */
 const setNotice=useCallback((message:string,undoAction?:{label:string;run:()=>void}|null)=>{setNoticeText(message);setUndo(undoAction||null);},[]);
 /** Runs one server action, refreshes the data and reports errors in the toast. Returns null on failure. */
 const run=useCallback(async(action:AdminAction,success?:string)=>{setBusy(true);try{const result=await call({data:action});await refresh();if(success)setNotice(success);return result||{};}catch(e){setNotice(customerMessage(e,'Could not save. Please try again.'));return null;}finally{setBusy(false);}},[call,refresh]);
 /** Runs several actions (one per selected row), refreshing once at the end. Returns how many worked and the first error. */
 const runMany=useCallback(async(actions:AdminAction[])=>{setBusy(true);let ok=0,error='';try{for(const a of actions){try{await call({data:a});ok++;}catch(e){error||=customerMessage(e,'Could not save. Please try again.');}}await refresh();}finally{setBusy(false);}return {ok,failed:actions.length-ok,error};},[call,refresh]);
 function draft(group:string,label:string,value:string){setDrafts(d=>({...d,[group]:{...d[group],[label]:value}}));}
 function clearDraft(group:string){setDrafts(d=>{const next={...d};delete next[group];return next;});}
 function toggle(key:string,value:boolean){setLocalSettings(s=>({...s,[key]:value}));void call({data:{type:'ui.save',settings:{[key]:value}}}).catch(e=>setNotice(customerMessage(e,'Could not save this setting.')));}
 function select(entity:string,id:string){setSelected(s=>({...s,[entity]:id}));}
 function saveSections(sections:string[]){return run({type:'ui.save',sections},'Section order saved.');}
 return {state,snap,query,run,runMany,refresh,busy,notice,undo,setNotice,dialog,setDialog,search,setSearch,draft,clearDraft,toggle,select,saveSections};
}
const CMSContext=createContext<ReturnType<typeof useCMSValue>|null>(null);
export function CMSProvider({children,remote=true}:{children:ReactNode;remote?:boolean}){return <CMSContext.Provider value={useCMSValue(remote)}>{children}</CMSContext.Provider>;}
export function useCMS(){const value=useContext(CMSContext);if(!value)throw new Error('CMSProvider is required');return value;}
export function draftGroup(number:number,selected:string){if([3,53].includes(number))return 'product:'+selected;if(number===4)return 'new-product';if(number===9)return 'add-stock';if(number===10)return 'import-stock';if(number===14)return 'deliver-order:'+selected;if(number===50)return 'replace-order:'+selected;if([26,27].includes(number))return 'homepage';return 'screen:'+number+':'+selected;}
export function mask(value:string){return value.replace(/(Password:\s*)[^\n]+/gi,'$1••••••••••••');}
export function exportCSV(dataset:Dataset,name:string){const escape=(s:string)=>'"'+String(s??'').replace(/"/g,'""')+'"';const csv=[dataset.headers,...dataset.rows.map(r=>r.cells)].map(row=>row.map(escape).join(',')).join('\r\n'),url=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8;'}));const link=document.createElement('a');link.href=url;link.download='5xtools-'+name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
export function parseCSV(text:string){const rows:string[][]=[];let row:string[]=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}else cell+=c;}row.push(cell);if(row.some(v=>v.trim()))rows.push(row);if(quoted)throw new Error('Unclosed quotation mark in CSV.');return rows;}
