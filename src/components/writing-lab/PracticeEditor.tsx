"use client";
import { useState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { apiFetch } from "@/lib/api-client";
import type { LabCopy } from "@/content/writing-lab";

export function PracticeEditor({ moduleId, copy, signedIn, essayId }: { moduleId:string; copy:LabCopy; signedIn:boolean; essayId?:string }) {
  const { locale,t } = useI18n();
  const zh=locale==="zh-CN";
  const say=(en:string,cn:string)=>zh?cn:en;
  const [answers,setAnswers]=useState(["","",""]);
  const [checks,setChecks]=useState([false,false,false]);
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const text=()=>[...copy.prompts.flatMap((q,i)=>[q,answers[i]||"—"]),say("My self-check", "我的自查"),...copy.checks.map((check,i)=>`${checks[i]?"[x]":"[ ]"} ${check}`)].join("\n\n");
  const download=()=>{const url=URL.createObjectURL(new Blob([`# ${copy.title}\n\n${text()}`],{type:"text/markdown;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=`truedraft-${moduleId}.md`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  async function save(attach:boolean) {
    setBusy(true);setStatus("");
    const response = attach && essayId ? await apiFetch(`/api/essays/${essayId}/brainstorm-notes`, {method:"POST",body:{turns:copy.prompts.flatMap((q,i)=>answers[i].trim()?[{role:"coach",text:q},{role:"student",text:answers[i]}]:[])}}) : await apiFetch("/api/writing-material",{method:"POST",body:{items:[{kind:moduleId==="story"?"story":"practice",title:copy.title,body:text(),tags:[moduleId],retrievalAllowed:false}]}});
    setBusy(false);setStatus(response.ok ? say("Saved to your workspace.","已保存到个人工作台。") : t(`errors.${response.code}` as never));
  }
  return <div className="mt-6 space-y-5">
    <div className="card p-5 sm:p-6"><h2 className="text-xl font-semibold">{say("Your worksheet", "我的练习")}</h2><p className="mt-2 text-sm text-ink-soft">{answers.filter(a=>a.trim()).length} / 3 {say("answers", "个回答")}</p>{copy.prompts.map((question,i)=><label key={i} className="mt-5 block font-medium"><span className="block mb-2">{question}</span><textarea className="input w-full min-h-28 font-normal" rows={4} maxLength={1800} value={answers[i]} onChange={e=>{setAnswers(old=>old.map((a,j)=>i===j?e.target.value:a));setStatus("");}} placeholder={say("Write your own notes here…", "在这里记录真实想法…")}/></label>)}</div>
    <div className="card p-5 sm:p-6"><h2 className="text-xl font-semibold">{say("Self-check", "自查")}</h2><p className="mt-2 text-sm text-ink-soft">{checks.filter(Boolean).length} / 3 {say("checked", "项已确认")}</p>{copy.checks.map((check,i)=><label key={i} className="mt-3 flex items-start gap-3 text-sm"><input className="mt-1 h-5 w-5 accent-teal" type="checkbox" checked={checks[i]} onChange={e=>{setChecks(old=>old.map((x,j)=>j===i?e.target.checked:x));setStatus("");}}/><span>{check}</span></label>)}</div>
    <div className="card p-5 flex flex-wrap items-center gap-3"><button className="btn btn-secondary" onClick={download}>{say("Download worksheet", "下载练习笔记")}</button>{signedIn?<button disabled={busy||!answers.some(a=>a.trim())} className="btn btn-primary" onClick={()=>save(false)}>{say("Save to my material", "保存到我的素材库")}</button>:<Link href="/sign-in?intent=lab" className="text-sm">{say("Sign in to keep your material", "登录后可保存素材")}</Link>}{essayId?<button disabled={busy||!answers.some(a=>a.trim())} className="btn btn-secondary" onClick={()=>save(true)}>{say("Save to this essay's notes", "保存到当前文书笔记")}</button>:null}<p role="status" className="text-sm text-ink-soft w-full">{status||say("Your answers are kept in this page until you save or download them.", "保存或下载前，回答仅保留在当前页面。")}</p></div>
  </div>;
}
