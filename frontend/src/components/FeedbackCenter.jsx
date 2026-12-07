import { useEffect, useRef, useState } from "react";
import { ImagePlus, Send, ShieldCheck, X } from "lucide-react";

const API = "http://localhost:5000/api";
const categories = ["Bug Report", "Feature Request", "Recommendation Issue", "AI Clothing Classification Issue", "Weather-Related Issue", "UI/UX Issue", "General Feedback"];

export function FeedbackCenter() {
  const [category, setCategory] = useState(categories[0]);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    try {
      const form = new FormData(); form.append("category", category); form.append("subject", subject); form.append("description", description); if (file) form.append("screenshot", file);
      const response = await fetch(`${API}/auth/feedback`, { method: "POST", headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` }, body: form });
      const data = await response.json(); if (!response.ok) throw new Error(data.message || "Could not submit report.");
      setNotice(`Report ${data.report.reportId} was submitted. You can follow its status in My Reports.`); setCategory(categories[0]); setSubject(""); setDescription(""); setFile(null); if (fileRef.current) fileRef.current.value = "";
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return <section className="mx-auto max-w-3xl space-y-7">
    <header><p className="text-[11px] font-semibold uppercase tracking-[.22em] text-[#D98286]">Member care</p><h1 className="mt-2 font-serif-editorial text-4xl font-semibold">Help & Feedback</h1><p className="mt-2 text-sm text-[#6E615F]">Tell us what happened. Your report goes directly to the OutfitMuse team.</p></header>
    <form onSubmit={submit} className="editorial-card space-y-5 rounded-3xl p-6 sm:p-8">
      {notice && <div role="status" className="rounded-2xl border border-[#B8C9B1] bg-[#EEF3EC] p-4 text-sm text-[#456243]">{notice}</div>}
      {error && <div role="alert" className="rounded-2xl border border-[#E7B7B7] bg-[#FFF1F0] p-4 text-sm text-[#9B3F43]">{error}</div>}
      <label className="block space-y-2 text-xs font-semibold text-[#4E4240]">Feedback category<select value={category} onChange={e=>setCategory(e.target.value)} className="input-luxury h-12 w-full rounded-xl px-4 text-sm">{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <label className="block space-y-2 text-xs font-semibold text-[#4E4240]">Subject<input required minLength={3} maxLength={160} value={subject} onChange={e=>setSubject(e.target.value)} placeholder="A short summary" className="input-luxury h-12 w-full rounded-xl px-4 text-sm" /></label>
      <label className="block space-y-2 text-xs font-semibold text-[#4E4240]">Description<textarea required minLength={10} maxLength={5000} rows={6} value={description} onChange={e=>setDescription(e.target.value)} placeholder="What were you trying to do, and what happened?" className="input-luxury w-full rounded-xl px-4 py-3 text-sm" /><span className="block text-right font-normal text-[#8A7C79]">{description.length}/5000</span></label>
      <div><span className="mb-2 block text-xs font-semibold text-[#4E4240]">Screenshot <span className="font-normal text-[#8A7C79]">(optional, JPG/PNG/WEBP up to 5 MB)</span></span><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const chosen=e.target.files?.[0]; if(chosen && chosen.size>5*1024*1024){setError("Choose an image smaller than 5 MB.");e.target.value="";setFile(null);return;}setError("");setFile(chosen||null);}} className="sr-only" /><button type="button" onClick={()=>fileRef.current?.click()} className="btn-outline-ivory inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs"><ImagePlus className="h-4 w-4" />{file ? file.name : "Attach an image"}</button>{file&&<button type="button" aria-label="Remove screenshot" onClick={()=>{setFile(null);if(fileRef.current)fileRef.current.value="";}} className="ml-2 rounded-full p-2 hover:bg-white"><X className="h-4 w-4"/></button>}</div>
      <div className="flex flex-col gap-4 border-t border-[#DADDE2] pt-5 sm:flex-row sm:items-center sm:justify-between"><p className="inline-flex items-center gap-2 text-xs text-[#6E615F]"><ShieldCheck className="h-4 w-4 text-[#5F735B]"/>Your report is visible only to you and authorized admins.</p><button disabled={busy} className="btn-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs disabled:opacity-60"><Send className="h-4 w-4"/>{busy?"Submitting…":"Submit feedback"}</button></div>
    </form>
  </section>;
}

export function MyReports() {
  const [reports,setReports]=useState(null); const [error,setError]=useState("");
  useEffect(()=>{let alive=true; fetch(`${API}/auth/feedback`,{headers:{Authorization:`Bearer ${sessionStorage.getItem("token")}`}}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.message);if(alive)setReports(d.reports||[]);}).catch(e=>alive&&setError(e.message||"Could not load reports."));return()=>{alive=false;};},[]);
  const tone={Pending:"bg-[#F8EFDA] text-[#8A6B31]","In Review":"bg-[#F2C5C7]/55 text-[#9A5559]",Resolved:"bg-[#EEF3EC] text-[#456243]",Closed:"bg-[#ECE9E7] text-[#6E615F]"};
  return <section className="space-y-7"><header><p className="text-[11px] font-semibold uppercase tracking-[.22em] text-[#D98286]">Your support history</p><h1 className="mt-2 font-serif-editorial text-4xl font-semibold">My Reports</h1><p className="mt-2 text-sm text-[#6E615F]">Status updates and replies from the OutfitMuse team appear here.</p></header>{error&&<p role="alert" className="rounded-2xl bg-[#FFF1F0] p-4 text-sm text-[#9B3F43]">{error}</p>}{reports===null&&!error?<div className="editorial-card animate-pulse rounded-3xl p-8 text-sm text-[#8A7C79]">Loading your reports…</div>:reports?.length===0?<div className="editorial-card rounded-3xl p-10 text-center"><h2 className="font-serif-editorial text-2xl">No reports yet</h2><p className="mt-2 text-sm text-[#6E615F]">Your submitted feedback will be listed here.</p></div>:<div className="space-y-4">{reports?.map(r=><article key={r.reportId} className="editorial-card rounded-3xl p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-[#D98286]">{r.reportId} · {r.category}</p><h2 className="mt-1 font-serif-editorial text-2xl font-semibold">{r.subject}</h2><p className="mt-1 text-xs text-[#8A7C79]">Submitted {new Date(r.createdAt).toLocaleString()}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone[r.status]||tone.Pending}`}>{r.status}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#514744]">{r.description}</p>{r.attachmentUrl&&<a href={r.attachmentUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-semibold text-[#B25B60] underline">View attached screenshot</a>}{r.adminResponse&&<div className="mt-5 rounded-2xl bg-[#EEF3EC] p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-[#5F735B]">OutfitMuse response</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#354332]">{r.adminResponse}</p></div>}</article>)}</div>}</section>;
}
