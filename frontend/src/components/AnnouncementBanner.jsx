import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";

export default function AnnouncementBanner() {
  const [items,setItems]=useState([]);
  useEffect(()=>{let active=true;fetch("http://localhost:5000/api/announcements",{headers:{Authorization:`Bearer ${sessionStorage.getItem("token")}`}}).then(r=>r.ok?r.json():{announcements:[]}).then(d=>active&&setItems(d.announcements||[])).catch(()=>{});return()=>{active=false;};},[]);
  if(!items.length)return null;
  return <div className="mb-6 space-y-3">{items.map(item=><article key={item._id} className="flex gap-3 rounded-2xl border border-[#EAD5D3] bg-white/75 p-4"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-[#D98286]"/><div><p className="text-[10px] font-semibold uppercase tracking-wider text-[#B25B60]">{item.type} · OutfitMuse</p><h2 className="mt-1 font-serif-editorial text-lg font-semibold">{item.title}</h2><p className="mt-1 text-xs leading-5 text-[#6E615F]">{item.description}</p></div></article>)}</div>;
}
