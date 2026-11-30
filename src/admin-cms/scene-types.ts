// @ts-nocheck
import type { CSSProperties } from 'react';
export type DesignNode={id:string;parent:string|null;name:string;type:string;order?:number;style:CSSProperties;text?:string;runs?:{text:string;style:CSSProperties}[];component?:string;asset?:string;assetStyle?:CSSProperties;links?:string[];layout?:{mode:string;gap:number;padding:number[];align:string;justify:string;h:string;v:string}};
export type DesignScene={id:string;name:string;width:number;height:number;assetRoot:string;nodes:DesignNode[]};
