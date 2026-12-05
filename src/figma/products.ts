// @ts-nocheck
export type Brand="chatgpt"|"canva"|"claude"|"spotify"|"figma"|"notion"|"netflix"|"lovable"|"bolt"|"gemini"|"prime";
export type Category="AI Builders"|"AI Assistants"|"Design & Creative"|"Entertainment"|"Productivity";
export type Product={id:Brand;name:string;category:Category;description:string;price:number;background:string;access:string;login:string;details?:string;available?:number|null;sold?:number|null;image?:string|null;oldPrice?:number|null;rating?:number|null;reviews?:number;featured?:boolean};
export const products: Product[] = [
  { id: "chatgpt", name: "ChatGPT Plus", category: "AI Assistants", description: "Your everyday thinking partner.", price: 1990, background: "#DBE5DA", access: "Account access", login: "https://chatgpt.com/" },
  { id: "canva", name: "Canva Pro", category: "Design & Creative", description: "From first idea to final design.", price: 990, background: "#E4DFF1", access: "Account access", login: "https://www.canva.com/login/" },
  { id: "claude", name: "Claude Pro", category: "AI Assistants", description: "Go deeper with your best ideas.", price: 2190, background: "#F1D5C5", access: "Account access", login: "https://claude.ai/login" },
  { id: "spotify", name: "Spotify Premium", category: "Entertainment", description: "More music. Fewer interruptions.", price: 249, background: "#DBE5DA", access: "Account access", login: "https://accounts.spotify.com/" },
  { id: "lovable", name: "Lovable", category: "AI Builders", description: "Build your next app with AI.", price: 1990, background: "#F1D5C5", access: "Account access", login: "https://lovable.dev/" },
  { id: "bolt", name: "Bolt", category: "AI Builders", description: "From an idea to a working app.", price: 1490, background: "#E4DFF1", access: "Account access", login: "https://bolt.new/" },
  { id: "gemini", name: "Gemini", category: "AI Assistants", description: "Help with ideas, work and research.", price: 1190, background: "#DBE5DA", access: "Account access", login: "https://gemini.google.com/" },
  { id: "figma", name: "Figma Professional", category: "Design & Creative", description: "A shared space for great design.", price: 1590, background: "#E4DFF1", access: "Full seat", login: "https://www.figma.com/login" },
  { id: "netflix", name: "Netflix", category: "Entertainment", description: "Your next great watch awaits.", price: 399, background: "#F1D5C5", access: "Single profile", login: "https://www.netflix.com/login" },
  { id: "prime", name: "Prime Video", category: "Entertainment", description: "For your next movie night.", price: 299, background: "#DBE5DA", access: "Account access", login: "https://www.primevideo.com/" },
  { id: "notion", name: "Notion Plus", category: "Productivity", description: "Give your projects a home.", price: 899, background: "#F3EFE5", access: "Workspace plan", login: "https://www.notion.so/login" },
];

export const money=(n:number)=>`৳ ${new Intl.NumberFormat("en-BD").format(n)}`;
export const productSlug=(p:Product)=>p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-");
export const bySlug=(slug:string)=>products.find(p=>productSlug(p)===slug)||products[1];
