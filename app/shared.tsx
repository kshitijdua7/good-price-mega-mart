'use client';
// Pieces shared by the storefront, the cart/checkout/account pages and the owner dashboard.
import {createContext,useContext} from 'react';
import frames from './photo-frames.json';
import {ArrowUpRight, Heater, Fan, CookingPot} from 'lucide-react';
import type {Product,Settings,User} from './catalog-data';
import {dict} from './i18n';

export type Shop={
 t:(s:string)=>string,products:Product[],settings:Settings,
 /** False when no database is connected: the site then works as an enquiry-only catalogue. */
 shop:boolean,
 user:User|null,userLoaded:boolean,ownerExists:boolean,setUser:(u:User|null)=>void,
 cart:Record<string,number>,setQty:(id:string,qty:number)=>void,clearCart:()=>void,
 saved:string[],compare:string[],toggleSave:(id:string)=>void,toggleCompare:(id:string)=>void,
 say:(message:string)=>void,
};
export const Ctx=createContext<Shop>(null as unknown as Shop);

const hindiLabels=new Map(Object.entries(dict).map(([key,value])=>[key.toLowerCase(),value[0]]));
export const hindiLabel=(value:string)=>hindiLabels.get(value.toLowerCase())??value;
const punjabiLabels=new Map(Object.entries(dict).map(([key,value])=>[key.toLowerCase(),value[1]]));
// The language of WhatsApp messages follows the language the visitor chose for the site.
export type WaLang='en'|'hi'|'pa';
let waLang:WaLang='en';
export const setWaLang=(l:WaLang)=>{waLang=l};
export const getWaLang=()=>waLang;
export const waLabel=(value:string)=>waLang==='hi'?hindiLabel(value):waLang==='pa'?(punjabiLabels.get(value.toLowerCase())??value):value;
export const waPick=(en:string,hi:string,pa:string)=>waLang==='hi'?hi:waLang==='pa'?pa:en;
export const phone='919872850453';
export const waText=(text:string)=>'https://wa.me/'+phone+'?text='+encodeURIComponent(text);
export const rupees=(n:number)=>'₹'+Math.round(n).toLocaleString('en-IN');
export const orderable=(p?:Product)=>!!p&&p.price!==null&&p.inStock;
export const feeLabel=(fee:number|null,t:(s:string)=>string)=>fee===null?t('Confirmed by the store'):fee===0?t('Free'):rupees(fee);

export async function api<T=Record<string,unknown>>(path:string,method='GET',body?:unknown):Promise<T>{
 const res=await fetch('/api/'+path,{method,headers:body!==undefined?{'content-type':'application/json'}:undefined,body:body!==undefined?JSON.stringify(body):undefined});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.error||'Something went wrong. Please try again.');
 return data as T;
}

export function Appliance({type='washer',className=''}:{type?:string,className?:string}) {const t=useContext(Ctx)?.t??((x:string)=>x);const Icon = type === 'chimney' ? Fan : type === 'heater' ? Heater : type === 'air-fryer' ? CookingPot : null;
 if (Icon) return <Icon size="45%" strokeWidth={1.15} aria-label={type}/>;
 return <div className={'appliance '+type+' '+className} aria-label={'Illustration of '+type} role="img"><div className="appliance-top"><span>{t('GOOD LIVING')}</span><i/><b>◦ ◦ ◦</b></div><div className="appliance-body"><div className="appliance-door"><div className="drum"/></div><div className="handle"/><div className="seam"/><div className="vents"/><div className="plate p1"/><div className="plate p2"/><div className="plate p3"/></div><div className="feet"/></div>}
type PhotoFrame = { width:number; height:number; clip?:string; corners?:number[]; aspect?:number; label?:number[]; extra?:number[][]; shade?:string };
const photoFrames: Record<string, PhotoFrame> = frames;

// Corners are percentages, clockwise from top left. Invert the mapping
// from the unit square to the photographed face so its edges render level.
function projection({corners, width, height, aspect=width/height}:PhotoFrame) {
 if (!corners) return 'scale(1,'+(width/height/aspect)+')';
 const [x,y,x1,y1,x2,y2,x3,y3] = corners.map((n,i)=>n/100*(i%2 ? height/width : 1));
 const dx=x-x1+x2-x3, dy=y-y1+y2-y3;
 const det=(x1-x2)*(y3-y2)-(x3-x2)*(y1-y2);
 const g=(dx*(y3-y2)-dy*(x3-x2))/det, h=(dy*(x1-x2)-dx*(y1-y2))/det;
 const a=x1*(1+g)-x, b=x3*(1+h)-x, d=y1*(1+g)-y, e=y3*(1+h)-y;
 const divisor=a*e-b*d;
 const matrix=[
  e-y*h, (y*g-d)/aspect, 0, d*h-e*g,
  x*h-b, (a-x*g)/aspect, 0, b*g-a*h,
  0, 0, divisor, 0,
  b*y-x*e, (x*d-a*y)/aspect, 0, divisor
 ];
 return 'matrix3d('+matrix.map(n=>+(n/divisor).toFixed(8)).join(',')+')';
}

export function Art({p}:{p:Pick<Product,'image'|'name'|'type'>}) {
 if (!p.image) return <Appliance type={p.type}/>;
 const frame = photoFrames[p.image];
 if (!frame) return <img className="product-photo" src={p.image} alt={p.name} loading="lazy"/>;

 // Fit the original photo inside any card and clip the surrounding showroom shelves.
 const {width,height,clip,label,aspect=width/height} = frame;
 return <div className="product-photo showroom-frame">
  <div className="photo-window" style={{width:'min(100cqw, '+(100*aspect)+'cqh)',aspectRatio:aspect}}>
   <div className="photo-plane" style={{
    '--projection':projection(frame),
    clipPath:clip ? 'polygon('+clip+')' : undefined
   } as React.CSSProperties}>
    <img src={p.image} alt={p.name} loading="lazy" width={width} height={height}/>
    {label && [label,...(frame.extra || [])].map(([left,top,w,h],i)=>
     <span key={i} aria-hidden="true" className="paper-label" style={{
      left:left+'%',top:top+'%',width:w+'%',height:h+'%',background:frame.shade
     }}/>
    )}
   </div>
  </div>
 </div>;
}
export function Btn({children,href,secondary=false}:{children:React.ReactNode,href:string,secondary?:boolean}) {return <a className={'btn '+(secondary?'secondary':'')} href={href}>{children}<ArrowUpRight size={17}/></a>}
