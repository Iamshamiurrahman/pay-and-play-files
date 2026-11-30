// @ts-nocheck
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
export type FieldKey='contact'|'code'|'resetEmail'|'name'|'email'|'phone'|'whatsapp'|'loginEmail'|'password'|'confirmPassword';
export type Values=Record<FieldKey,string>;
const blank:Values={contact:'',code:'',resetEmail:'',name:'',email:'',phone:'',whatsapp:'',loginEmail:'',password:'',confirmPassword:''};
type Notice={message:string;to?:string;label?:string}|null;
type Dialog={title:string;kind:'support'|'policy'|'menu'|'faq'|'bag'}|null;
function useModel(){
 const [savedProfile,setSavedProfile]=useState({name:'',email:'',phone:'',whatsapp:'',loginEmail:''});
 const [values,setValues]=useState<Values>({...blank}),[signedIn,setSignedIn]=useState(false),[notice,setNotice]=useState<Notice>(null),[dialog,setDialog]=useState<Dialog>(null),[filter,setFilter]=useState('All orders'),[pendingContact,setPendingContact]=useState<{whatsapp:string;email:string}|null>(null),[bag,setBag]=useState<string[]>([]),[ready,setReady]=useState(false);
 useEffect(()=>{try{const contact=sessionStorage.getItem('5xtools-signin-email');if(contact)setValues(old=>({...old,contact}));localStorage.removeItem('5xtools-account-preview-v1');}catch{}setReady(true);},[]);
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(null),notice.to?15000:5000);return()=>clearTimeout(t);},[notice]);
 const setValue=(key:FieldKey,value:string)=>{if(key==='contact')try{sessionStorage.setItem('5xtools-signin-email',value);}catch{}setValues(old=>({...old,[key]:value}));};
 function reset(){setSavedProfile({name:'',email:'',phone:'',whatsapp:'',loginEmail:''});setValues({...blank});setSignedIn(false);setNotice(null);setDialog(null);setFilter('All orders');setPendingContact(null);setBag([]);}
 return {savedProfile,setSavedProfile,values,setValues,setValue,signedIn,setSignedIn,notice,setNotice,dialog,setDialog,filter,setFilter,pendingContact,setPendingContact,bag,setBag,reset,ready};
}
type Model=ReturnType<typeof useModel>;const Context=createContext<Model|null>(null);
export function StoreProvider({children}:{children:ReactNode}){const state=useModel();return <Context.Provider value={state}>{children}</Context.Provider>;}
export function useStore(){const state=useContext(Context);if(!state)throw new Error('StoreProvider is required');return state;}
export const validWhatsApp=(value:string)=>/^(?:\+?8801|01)[3-9][0-9]{8}$/.test(value.replace(/\s+/g,''));
export const validEmail=(value:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
