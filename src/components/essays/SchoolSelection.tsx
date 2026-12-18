"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { apiFetch } from "@/lib/api-client";
import { useToast } from "@/components/ui/Toaster";
import { ConfirmDialog } from "@/components/ui/Dialog";

export function AddEssaySchool({ schoolId }: { schoolId?: string }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const zh = locale === "zh-CN";
  async function add() {
    setBusy(true);
    const result = await apiFetch<{ id: string }>("/api/list", {
      method: "POST", body: schoolId ? { schoolId } : { customSchoolName: name.trim() },
    });
    setBusy(false);
    if (result.ok) {
      setName("");
      router.push(`/essays/schools?school=${result.data.id}#school-work`);
      router.refresh();
    } else {
      notify(t(`errors.${result.code}` as never), "error");
      if (result.code === "already_on_list") router.refresh();
    }
  }
  if (schoolId) return <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={add}>{zh ? "加入文书清单" : "Add school"}</button>;
  return (
    <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); void add(); }}>
      <label className="min-w-0 flex-1 text-sm font-medium">
        {zh ? "手动添加学校" : "Add a school manually"}
        <input className="input mt-1 w-full" required maxLength={160} value={name} onChange={(event) => setName(event.target.value)} placeholder={zh ? "学校名称" : "School name"} />
      </label>
      <button type="submit" className="btn btn-secondary" disabled={busy || !name.trim()}>{zh ? "添加" : "Add"}</button>
    </form>
  );
}

export function RemoveEssaySchool({ id, name }: { id: string; name: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const notify = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    const result = await apiFetch(`/api/list/${id}`, { method: "DELETE" });
    setBusy(false);
    if (result.ok) {
      setOpen(false);
      router.push("/essays/schools");
      router.refresh();
    } else notify(t(`errors.${result.code}` as never), "error");
  }
  return <>
    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>{t("list.remove")}</button>
    <ConfirmDialog open={open} onOpenChange={setOpen} title={t("list.remove")} body={t("list.removeConfirm", { name })} confirmLabel={t("list.remove")} busy={busy} onConfirm={remove} />
  </>;
}
