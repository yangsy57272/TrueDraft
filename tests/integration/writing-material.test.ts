import { describe, expect, it } from "vitest";
import { db } from "@/db";
import { writingMaterial } from "@/db/schema";
import { POST as add, GET as list } from "@/app/api/writing-material/route";
import { GET as get, PUT as update, DELETE as remove } from "@/app/api/writing-material/[id]/route";
import { POST as createEssay } from "@/app/api/essays/route";
import { POST as consent } from "@/app/api/consent/route";
import { exportUserData, deleteAccount } from "@/server/services/account";
import { privateReferencePassages } from "@/server/services/writing-material";
import { prepareAiRun } from "@/server/ai/run";
import { buildUserMessage } from "@/server/ai/prompts";
import { getUserFromHeaders } from "@/server/session";
import { ctx, json, req, sampleEssay, signIn } from "../helpers/http";

const reference = { kind: "reference", title: "Disagreement practice", body: "Disagreement: ask a specific question before deciding. PRIVATE-SYNTHETIC-ONLY.", tags: ["dialogue"], retrievalAllowed: false };

describe("private writing reference library", () => {
  it("deduplicates imports, encrypts content, scopes every access, exports and deletes with the account", async () => {
    const a = await signIn("a@example.test"), b = await signIn("b@example.test");
    const body = { items: [reference] };
    const added = await json(await add(req("POST", "/x", { cookie: a.cookie, body }), undefined as never));
    const id = added.ids[0];
    const duplicate = await json(await add(req("POST", "/x", { cookie: a.cookie, body }), undefined as never));
    expect(duplicate).toEqual({ ids: [], skipped: 1 });
    const rows = await db.select().from(writingMaterial);
    expect(JSON.stringify(rows)).not.toContain("PRIVATE-SYNTHETIC-ONLY");
    expect((await get(req("GET", "/x", { cookie: b.cookie }), ctx({ id }))).status).toBe(404);
    expect((await update(req("PUT", "/x", { cookie: b.cookie, body: reference }), ctx({ id }))).status).toBe(404);
    expect((await remove(req("DELETE", "/x", { cookie: b.cookie }), ctx({ id }))).status).toBe(404);
    expect((await json(await list(req("GET", "/x", { cookie: b.cookie }), undefined as never))).items).toEqual([]);
    expect((await json(await list(req("GET", "/x?q=private-synthetic", { cookie: a.cookie }), undefined as never))).items).toHaveLength(1);
    expect((await exportUserData(a.userId)).writingMaterials[0].body).toContain("PRIVATE-SYNTHETIC-ONLY");
    await deleteAccount(a.userId);
    expect(await db.select().from(writingMaterial)).toHaveLength(0);
  });

  it("uses only explicitly enabled, relevant owner material in consented AI input", async () => {
    const a = await signIn("a@example.test"), b = await signIn("b@example.test");
    const added = await json(await add(req("POST", "/x", { cookie: a.cookie, body: { items: [reference] } }), undefined as never));
    await add(req("POST", "/x", { cookie: b.cookie, body: { items: [{ ...reference, body: "Disagreement: FOREIGN-PRIVATE-EXAMPLE", retrievalAllowed: true }] } }), undefined as never);
    expect(await privateReferencePassages(a.userId, "Describe a disagreement")).toEqual([]);
    const user = (await getUserFromHeaders(new Headers({ cookie: a.cookie })))!;
    const essayId = (await json(await createEssay(req("POST", "/x", { cookie: a.cookie, body: { ...sampleEssay, applicationType: "supplemental", promptText: "Describe a disagreement and what you learned." } }), undefined as never))).id;
    await consent(req("POST", "/x", { cookie: a.cookie, body: { consentType: "ai_processing", action: "grant" } }), undefined as never);
    const disabled = await prepareAiRun(user, essayId, "prompt_decoder", {});
    expect(buildUserMessage(disabled.promptInput)).toContain("TrueDraft original practice library / dialogue");
    expect(buildUserMessage(disabled.promptInput)).not.toContain("PRIVATE-SYNTHETIC-ONLY");
    await update(req("PUT", "/x", { cookie: a.cookie, body: { ...reference, retrievalAllowed: true } }), ctx({ id: added.ids[0] }));
    const enabled = await prepareAiRun(user, essayId, "prompt_decoder", {});
    expect(buildUserMessage(enabled.promptInput)).toContain("<private_reference>");
    expect(buildUserMessage(enabled.promptInput)).toContain("PRIVATE-SYNTHETIC-ONLY");
    expect(buildUserMessage(enabled.promptInput)).not.toContain("FOREIGN-PRIVATE-EXAMPLE");
  });
});
