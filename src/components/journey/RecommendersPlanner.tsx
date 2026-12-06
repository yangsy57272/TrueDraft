"use client";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { useI18n } from "@/i18n/client";
import { apiFetch } from "@/lib/api-client";
import { RECOMMENDER_ROLES, RECOMMENDER_STATUSES, type Recommender, type StudentProfile } from "@/lib/planning";
import { bragSheet, linkedSchools, recommenderTasks, ASK_LEAD_DAYS, type RecSchool, type RecTask } from "@/lib/recommenders";

type BragProfile = Pick<StudentProfile, "courses" | "activities" | "honors" | "interests" | "intendedMajors">;

const ROLE: Record<Recommender["role"], [string, string]> = { teacher: ["Teacher", "任课老师"], counselor: ["School counselor", "升学顾问"], other: ["Other", "其他"] };
const STATUS: Record<Recommender["status"], [string, string]> = { not_asked: ["Not asked yet", "尚未请求"], asked: ["Asked — waiting", "已请求，等待回复"], agreed: ["Agreed", "已同意"], submitted: ["Letter submitted", "推荐信已提交"], declined: ["Declined", "已婉拒"] };
const STATUS_BADGE: Record<Recommender["status"], string> = { not_asked: "badge-neutral", asked: "badge-developing", agreed: "badge-developing", submitted: "badge-strong", declined: "badge-attention" };

export function taskText(task: RecTask, zh: boolean) {
  const n = task.name;
  const t: Record<RecTask["kind"], [string, string]> = {
    ask: [`Ask ${n} for a recommendation`, `请 ${n} 写推荐信`],
    follow_up: [`Follow up with ${n}`, `跟进 ${n} 的回复`],
    send_materials: [`Send ${n} your brag sheet and deadlines`, `把个人情况表和截止日期发给 ${n}`],
    confirm: [`Check ${n}’s letter has been submitted`, `确认 ${n} 的推荐信已提交`],
    thank: [`Thank ${n}`, `感谢 ${n}`],
    replace: [`Ask someone else instead of ${n}`, `另请一位老师代替 ${n}`],
  };
  return t[task.kind][zh ? 1 : 0];
}

export function RecommendersPlanner({ initial, schools, profile, today }: { initial: Recommender[]; schools: RecSchool[]; profile: BragProfile; today: string }) {
  const { locale, t } = useI18n();
  const zh = locale === "zh-CN";
  const say = (en: string, cn: string) => (zh ? cn : en);
  const uid = useId();
  const [list, setList] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ name: "", role: "teacher" as Recommender["role"], subject: "", entryIds: [] as string[] });
  const tasks = useMemo(() => recommenderTasks(list, schools, today), [list, schools, today]);
  const fullProfile = profile as StudentProfile;

  async function send(method: "POST" | "PATCH" | "DELETE", body: object, done: string) {
    setBusy(true); setError(""); setStatus("");
    const res = await apiFetch<{ recommenders: Recommender[] }>("/api/profile/recommenders", { method, body });
    setBusy(false);
    if (!res.ok) { setError(t(`errors.${res.code}` as never)); return false; }
    setList(res.data.recommenders); setStatus(done); return true;
  }
  const patch = (id: string, fields: Partial<Recommender>, done = say("Saved.", "已保存。")) => send("PATCH", { id, ...fields }, done);

  const schoolChecks = (selected: string[], onChange: (ids: string[]) => void, prefix: string) => (
    <fieldset className="mt-2">
      <legend className="field-label text-sm">{say("Letter needed for", "需要推荐信的学校")}</legend>
      {schools.length ? (
        <div className="grid gap-1 sm:grid-cols-2">
          {schools.map((s) => (
            <label key={s.id} className="flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-teal" id={`${prefix}-${s.id}`} checked={selected.includes(s.id)} onChange={(e) => onChange(e.target.checked ? [...selected, s.id] : selected.filter((x) => x !== s.id))} />
              {s.name}
            </label>
          ))}
        </div>
      ) : (
        <p className="text-sm text-ink-soft">{say("Add schools to your college list first.", "请先把学校加入选校清单。")} <Link href="/schools/recommended">{say("Find schools →", "查找学校 →")}</Link></p>
      )}
    </fieldset>
  );

  return (
    <div className="space-y-6">
      <p className="notice text-sm">
        {say(
          `A planning aid: ask about ${ASK_LEAD_DAYS / 7} weeks before your earliest deadline, follow up after a week, and confirm a week before it’s due. Requirements differ — check how many letters each school wants and whether it uses a counselor letter. Nothing here is sent to your recommenders.`,
          `规划参考：在最早的截止日期前约 ${ASK_LEAD_DAYS / 7} 周提出请求，一周后跟进，截止前一周确认。各校要求不同——请核实每所学校需要几封推荐信、是否需要升学顾问推荐信。这里的内容不会自动发送给任何人。`,
        )}
      </p>
      <p role="status" aria-live="polite" className="text-sm">{status}</p>
      {error ? <p role="alert" className="notice notice-error">{error}</p> : null}

      <section className="card p-5" aria-labelledby={`${uid}-next`}>
        <h2 id={`${uid}-next`} className="text-xl font-semibold">{say("Next steps", "下一步")}</h2>
        {tasks.length ? (
          <ol className="mt-3 divide-y divide-line">
            {tasks.map((task) => (
              <li key={task.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{taskText(task, zh)}</p>
                  <p className="text-sm text-ink-soft">
                    {task.late ? <span className="badge badge-attention mr-2">{say("Late — do it now", "已偏晚，请尽快")}</span> : null}
                    {say("Suggested by", "建议完成")} {task.targetDate}
                    {task.dueDate ? ` · ${say("earliest deadline", "最早截止")} ${task.dueDate}` : ` · ${say("no deadline recorded yet", "尚未记录截止日期")}`}
                    {" · "}{task.schools.join(zh ? "、" : ", ")}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-ink-soft">{list.length ? say("Nothing to do right now. Link each recommender to the schools that need their letter to see reminders.", "目前没有待办。把推荐人和需要推荐信的学校关联起来，就会看到提醒。") : say("Add the teachers or counselor who will write for you.", "添加会为你写推荐信的老师或升学顾问。")}</p>
        )}
      </section>

      <ul className="grid gap-4 lg:grid-cols-2">
        {list.map((r) => {
          const { linked, due } = linkedSchools(r, schools, today);
          const sheet = bragSheet(fullProfile, r, schools, today);
          return (
            <li key={r.id} className="card min-w-0 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="break-words text-lg font-semibold">{r.name}</h3>
                  <p className="text-sm text-ink-soft">{ROLE[r.role][zh ? 1 : 0]}{r.subject ? ` · ${r.subject}` : ""}</p>
                </div>
                <span className={`badge ${STATUS_BADGE[r.status]}`}>{STATUS[r.status][zh ? 1 : 0]}</span>
              </div>
              <p className="mt-2 text-sm">
                {linked.length ? `${linked.map((s) => s.name).join(zh ? "、" : ", ")}` : say("Not linked to any school yet", "尚未关联学校")}
                {due ? ` · ${say("earliest deadline", "最早截止")} ${due}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {r.status === "not_asked" || r.status === "declined" ? <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => patch(r.id, { status: "asked", askedOn: today }, say("Marked as asked today.", "已记录今天提出请求。"))}>{say("I asked today", "今天已提出请求")}</button> : null}
                {r.status === "asked" ? <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => patch(r.id, { status: "agreed" })}>{say("They agreed", "对方已同意")}</button> : null}
                {r.status === "asked" ? <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => patch(r.id, { status: "declined" })}>{say("They declined", "对方婉拒")}</button> : null}
                {r.status === "agreed" && !r.materialsSentOn ? <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => patch(r.id, { materialsSentOn: today })}>{say("Brag sheet sent today", "今天已发送个人情况表")}</button> : null}
                {r.status === "agreed" ? <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => patch(r.id, { status: "submitted" })}>{say("Letter submitted", "推荐信已提交")}</button> : null}
                {r.status === "submitted" && !r.thankedOn ? <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => patch(r.id, { thankedOn: today })}>{say("Thank-you sent today", "今天已致谢")}</button> : null}
              </div>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-semibold">{say("Edit details", "编辑详情")}</summary>
                <RecommenderEditor r={r} busy={busy} say={say} zh={zh} schoolChecks={schoolChecks} onSave={(fields) => patch(r.id, fields)} onRemove={() => send("DELETE", { id: r.id }, say("Removed.", "已删除。"))} />
              </details>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold">{say("Brag sheet for this recommender", "给推荐人的个人情况表")}</summary>
                <p className="mt-2 text-xs text-ink-soft">{say("Built from your profile, in English. Edit it — especially the memory at the end — before you send it yourself.", "根据你的档案生成（英文）。发送前请自行修改，尤其是最后的具体回忆。")}</p>
                <label htmlFor={`${uid}-sheet-${r.id}`} className="sr-only">{say("Brag sheet text", "个人情况表文本")}</label>
                <textarea id={`${uid}-sheet-${r.id}`} readOnly className="input mt-2 font-mono text-xs" rows={12} value={sheet} />
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigator.clipboard?.writeText(sheet).then(() => setStatus(say("Copied.", "已复制。")), () => setError(say("Couldn’t copy — select the text instead.", "无法复制，请手动选择文本。")))}>{say("Copy", "复制")}</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { const url = URL.createObjectURL(new Blob([sheet], { type: "text/plain" })); const a = document.createElement("a"); a.href = url; a.download = `brag-sheet-${r.name.replace(/[^\w-]+/g, "-")}.txt`; a.click(); URL.revokeObjectURL(url); }}>{say("Download .txt", "下载 .txt")}</button>
                </div>
              </details>
            </li>
          );
        })}
      </ul>

      <section className="card p-5" aria-labelledby={`${uid}-add`}>
        <h2 id={`${uid}-add`} className="text-xl font-semibold">{say("Add a recommender", "添加推荐人")}</h2>
        <form
          className="mt-3 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!draft.name.trim()) return;
            if (await send("POST", draft, say("Recommender added.", "已添加推荐人。"))) setDraft({ name: "", role: "teacher", subject: "", entryIds: [] });
          }}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="field-label text-sm" htmlFor={`${uid}-name`}>{say("Name", "姓名")}</label><input id={`${uid}-name`} className="input" maxLength={80} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required /></div>
            <div><label className="field-label text-sm" htmlFor={`${uid}-role`}>{say("Role", "身份")}</label><select id={`${uid}-role`} className="input" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as Recommender["role"] })}>{RECOMMENDER_ROLES.map((r) => <option key={r} value={r}>{ROLE[r][zh ? 1 : 0]}</option>)}</select></div>
            <div><label className="field-label text-sm" htmlFor={`${uid}-subject`}>{say("Subject (optional)", "科目（可选）")}</label><input id={`${uid}-subject`} className="input" maxLength={80} value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} /></div>
          </div>
          {schoolChecks(draft.entryIds, (entryIds) => setDraft({ ...draft, entryIds }), `${uid}-new`)}
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !draft.name.trim()}>{say("Add recommender", "添加推荐人")}</button>
        </form>
      </section>
    </div>
  );
}

function RecommenderEditor({ r, busy, say, zh, schoolChecks, onSave, onRemove }: {
  r: Recommender; busy: boolean; zh: boolean; say: (en: string, cn: string) => string;
  schoolChecks: (selected: string[], onChange: (ids: string[]) => void, prefix: string) => React.ReactNode;
  onSave: (fields: Partial<Recommender>) => void; onRemove: () => void;
}) {
  const uid = useId();
  const [f, setF] = useState({ name: r.name, role: r.role, subject: r.subject, status: r.status, askedOn: r.askedOn ?? "", materialsSentOn: r.materialsSentOn ?? "", thankedOn: r.thankedOn ?? "", notes: r.notes, entryIds: r.entryIds });
  const date = (key: "askedOn" | "materialsSentOn" | "thankedOn", label: string) => (
    <div><label className="field-label text-sm" htmlFor={`${uid}-${key}`}>{label}</label><input id={`${uid}-${key}`} type="date" className="input" value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} /></div>
  );
  return (
    <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); onSave({ ...f, askedOn: f.askedOn || null, materialsSentOn: f.materialsSentOn || null, thankedOn: f.thankedOn || null }); }}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="field-label text-sm" htmlFor={`${uid}-name`}>{say("Name", "姓名")}</label><input id={`${uid}-name`} className="input" maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></div>
        <div><label className="field-label text-sm" htmlFor={`${uid}-subject`}>{say("Subject", "科目")}</label><input id={`${uid}-subject`} className="input" maxLength={80} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
        <div><label className="field-label text-sm" htmlFor={`${uid}-role`}>{say("Role", "身份")}</label><select id={`${uid}-role`} className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Recommender["role"] })}>{RECOMMENDER_ROLES.map((x) => <option key={x} value={x}>{ROLE[x][zh ? 1 : 0]}</option>)}</select></div>
        <div><label className="field-label text-sm" htmlFor={`${uid}-status`}>{say("Status", "状态")}</label><select id={`${uid}-status`} className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as Recommender["status"] })}>{RECOMMENDER_STATUSES.map((x) => <option key={x} value={x}>{STATUS[x][zh ? 1 : 0]}</option>)}</select></div>
        {date("askedOn", say("Asked on", "请求日期"))}
        {date("materialsSentOn", say("Brag sheet sent on", "发送个人情况表日期"))}
        {date("thankedOn", say("Thanked on", "致谢日期"))}
      </div>
      {schoolChecks(f.entryIds, (entryIds) => setF({ ...f, entryIds }), `${uid}-s`)}
      <div><label className="field-label text-sm" htmlFor={`${uid}-notes`}>{say("Private notes", "私人备注")}</label><textarea id={`${uid}-notes`} className="input" rows={2} maxLength={1000} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{say("Save", "保存")}</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={onRemove}>{say("Remove", "删除")}</button>
      </div>
    </form>
  );
}
