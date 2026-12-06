import { beforeEach, describe, expect, it } from "vitest";
import { DELETE as remove, GET as list, PATCH as patch, POST as add } from "@/app/api/profile/recommenders/route";
import { PUT as putProfile } from "@/app/api/profile/route";
import { POST as addToList } from "@/app/api/list/route";
import { json, req, signIn } from "../helpers/http";

let me: { cookie: string; userId: string };
let other: { cookie: string; userId: string };
let entryId: string;
let otherEntryId: string;

beforeEach(async () => {
  me = await signIn("rec-owner@example.test");
  other = await signIn("rec-other@example.test");
  entryId = (await json(await addToList(req("POST", "/x", { cookie: me.cookie, body: { customSchoolName: "Fictional College" } }), undefined as never))).id;
  otherEntryId = (await json(await addToList(req("POST", "/x", { cookie: other.cookie, body: { customSchoolName: "Someone Else's College" } }), undefined as never))).id;
});

describe("recommenders API", () => {
  it("adds, updates and removes recommenders, keeping links to the student's own schools only", async () => {
    const created = await add(req("POST", "/x", { cookie: me.cookie, body: { name: "Ms. Li", subject: "Physics", entryIds: [entryId, otherEntryId] } }), undefined as never);
    expect(created.status).toBe(201);
    const [r] = (await json(created)).recommenders;
    expect(r).toMatchObject({ name: "Ms. Li", role: "teacher", status: "not_asked", entryIds: [entryId] });

    const updated = await json(await patch(req("PATCH", "/x", { cookie: me.cookie, body: { id: r.id, status: "asked", askedOn: "2026-11-02" } }), undefined as never));
    expect(updated.recommenders[0]).toMatchObject({ status: "asked", askedOn: "2026-11-02", entryIds: [entryId] });

    // Another student can't see or change them.
    expect((await json(await list(req("GET", "/x", { cookie: other.cookie }), undefined as never))).recommenders).toEqual([]);
    expect((await patch(req("PATCH", "/x", { cookie: other.cookie, body: { id: r.id, status: "declined" } }), undefined as never)).status).toBe(404);

    expect((await json(await remove(req("DELETE", "/x", { cookie: me.cookie, body: { id: r.id } }), undefined as never))).recommenders).toEqual([]);
  });

  it("rejects bad input and caps the list", async () => {
    expect((await add(req("POST", "/x", { cookie: me.cookie, body: { name: "" } }), undefined as never)).status).toBe(400);
    expect((await add(req("POST", "/x", { cookie: me.cookie, body: { name: "X", askedOn: "next week" } }), undefined as never)).status).toBe(400);
    for (let i = 0; i < 10; i++) await add(req("POST", "/x", { cookie: me.cookie, body: { name: `Teacher ${i}` } }), undefined as never);
    expect((await add(req("POST", "/x", { cookie: me.cookie, body: { name: "One more" } }), undefined as never)).status).toBe(409);
  });

  it("survives a whole-profile save from the profile form", async () => {
    await add(req("POST", "/x", { cookie: me.cookie, body: { name: "Mr. Wu" } }), undefined as never);
    const saved = await json(await putProfile(req("PUT", "/x", { cookie: me.cookie, body: { profile: { interests: "Robots", recommenders: [] } } }), undefined as never));
    expect(saved.profile.interests).toBe("Robots");
    expect(saved.profile.recommenders.map((r: { name: string }) => r.name)).toEqual(["Mr. Wu"]);
  });
});
