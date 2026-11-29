// @ts-nocheck
export const screens = [
 {id:'3:318',name:'01 / Homepage',path:'/'},
 {id:'5:440',name:'02 / Shop all',path:'/shop'},
 {id:'5:755',name:'03 / Product detail',path:'/product/canva-pro'},
 {id:'19:944',name:'04 / Cart',path:'/cart'},
 {id:'19:1141',name:'05 / Cart / Empty',path:'/cart/empty'},
 {id:'5:996',name:'06 / Checkout / Your details',path:'/checkout'},
 {id:'63:1696',name:'07 / Payment / bKash',path:'/checkout/payment/bkash'},
 {id:'63:1810',name:'08 / Payment / Nagad',path:'/checkout/payment/nagad'},
 {id:'63:1924',name:'09 / Payment / Cards',path:'/checkout/payment/cards'},
 {id:'5:1140',name:'10 / Order received',path:'/order/received'},
 {id:'19:1477',name:'11 / Order details / Canva Pro',path:'/orders/TL-1048'},
 {id:'27:1644',name:'12 / Order details / ChatGPT Plus',path:'/orders/TL-1049'},
 {id:'27:1690',name:'13 / Order details / Spotify Premium',path:'/orders/TL-1050'},
 {id:'19:1578',name:'14 / Payment / Not completed',path:'/payment/not-completed'},
 {id:'22:939',name:'15 / Activation guide',path:'/activation-guide'},
 {id:'22:400',name:'16 / Search results',path:'/search?q=AI'},
 {id:'22:518',name:'17 / Search / No results',path:'/search/empty?q=Something+new'},
] as const;
export const frameToPath:Record<string,string>=Object.fromEntries(screens.map(s=>[s.id,s.path]));
