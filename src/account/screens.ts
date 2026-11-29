// @ts-nocheck
export const accountPages=[
 {kind:'signin',name:'01 / Sign in',path:'/sign-in',desktop:'20:403',mobile:'20:1237'},
 {kind:'created',name:'02 / Your account / Created at checkout',path:'/account/created',desktop:'20:503',mobile:'20:1308'},
 {kind:'reset',name:'03 / Reset password',path:'/reset-password',desktop:'20:606',mobile:'20:1382'},
 {kind:'checkEmail',name:'04 / Password / Check email',path:'/check-email',desktop:'20:697',mobile:'20:1444'},
 {kind:'overview',name:'05 / Account / overview',path:'/account',desktop:'20:795',mobile:'20:1510'},
 {kind:'orders',name:'06 / Account / orders',path:'/account/orders',desktop:'20:951',mobile:'20:1632'},
 {kind:'settings',name:'07 / Account / settings',path:'/account/settings',desktop:'20:1103',mobile:'20:1756'},
 {kind:'newPassword',name:'08 / Set a new password',path:'/new-password',desktop:'22:1087',mobile:'22:1160'},
 {kind:'verify',name:'09 / Verify sign-in code',path:'/verify-code',desktop:'66:1104',mobile:'66:1191'},
] as const;
export type AccountKind=typeof accountPages[number]['kind'];
export const screens=accountPages.flatMap(page=>(['desktop','mobile'] as const).map(layout=>({id:page[layout],name:page.name+' / '+layout,layout,kind:page.kind,path:page.path,preview:'/preview/'+page[layout].replace(':','-')})));
export const frameToPath:Record<string,string>=Object.fromEntries(screens.map(s=>[s.id,s.path]));
