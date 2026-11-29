export const helpPages=[
 {kind:'help',name:'01 / Help centre',path:'/help',desktop:'21:400',mobile:'21:1109'},
 {kind:'contact',name:'02 / Contact support',path:'/contact',desktop:'21:544',mobile:'21:1219'},
 {kind:'request',name:'03 / Request a product',path:'/request-product',desktop:'21:637',mobile:'21:1284'},
 {kind:'about',name:'04 / About 5xtools',path:'/about',desktop:'21:730',mobile:'21:1349'},
 {kind:'privacy',name:'05 / Privacy policy',path:'/privacy-policy',desktop:'21:854',mobile:'21:1445'},
 {kind:'terms',name:'06 / Terms of service',path:'/terms-of-service',desktop:'21:939',mobile:'21:1502'},
 {kind:'refund',name:'07 / Refund policy',path:'/refund-policy',desktop:'21:1024',mobile:'21:1559'},
 {kind:'received',name:'08 / Message received',path:'/message-received',desktop:'22:657',mobile:'22:898'},
] as const;
export type HelpKind=typeof helpPages[number]['kind'];
export const screens=helpPages.flatMap(p=>(['desktop','mobile']as const).map(layout=>({id:p[layout],name:p.name+' / '+layout,layout,kind:p.kind,path:p.path,preview:'/preview/'+p[layout].replace(':','-')})));
export const frameToPath:Record<string,string>=Object.fromEntries(screens.map(s=>[s.id,s.path]));
