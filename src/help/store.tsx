import {createContext,useContext,useState,type ReactNode} from 'react';
import {firstQuestion} from './faq-data';
export type AuxiliaryAction='menu'|'account'|'orders'|'support'|'request'|'bag'|'search'|'policies'|'faq';
export type Draft={name:string;email:string;order:string;subject:string;product:string;plan:string;message:string};
export type FormKind='contact'|'request';
const blank=():Draft=>({name:'',email:'',order:'',subject:'',product:'',plan:'',message:''});
function useModel(){
 const [dialog,setDialog]=useState<AuxiliaryAction|null>(null),[bag,setBag]=useState<string[]>([]),[notice,setNotice]=useState('');
 const [drafts,setDrafts]=useState({contact:blank(),request:blank()}),[lastSubmission,setLastSubmission]=useState<{kind:FormKind;values:Draft}|null>(null),[helpQuery,setHelpQuery]=useState(''),[topic,setTopic]=useState<string|null>(null),[openQuestion,setOpenQuestion]=useState<string|null>(firstQuestion);
 function updateDraft(kind:FormKind,key:keyof Draft,value:string){setDrafts(old=>({...old,[kind]:{...old[kind],[key]:value}}));}
 function reset(){setDialog(null);setBag([]);setNotice('');setDrafts({contact:blank(),request:blank()});setLastSubmission(null);setHelpQuery('');setTopic(null);setOpenQuestion(firstQuestion);}
 return {dialog,setDialog,bag,setBag,notice,setNotice,drafts,updateDraft,lastSubmission,setLastSubmission,helpQuery,setHelpQuery,topic,setTopic,openQuestion,setOpenQuestion,reset};
}
type Model=ReturnType<typeof useModel>;const Context=createContext<Model|null>(null);
export function HelpProvider({children}:{children:ReactNode}){return <Context.Provider value={useModel()}>{children}</Context.Provider>;}
export function usePreview(){const value=useContext(Context);if(!value)throw new Error('HelpProvider is required');return value;}
