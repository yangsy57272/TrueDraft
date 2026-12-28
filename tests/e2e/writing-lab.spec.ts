import { expect, test } from "@playwright/test";
import { signIn, createEssay, noHorizontalOverflow } from "./helpers";

test("public learner reads a model essay and downloads a hands-on worksheet", async ({page}) => {
  await page.goto("/model-essays?track=personal");
  await expect(page.getByRole("heading", {name:"Read model essays"})).toBeVisible();
  const model=page.getByRole("article").filter({hasText:"Three maps"});
  await model.getByText("Why this paragraph works").first().click();
  await expect(model.getByText(/recurring object/)).toBeVisible();
  await model.getByRole("link",{name:"Try the related exercise"}).click();
  await page.getByRole("textbox").first().fill("My fictional habit is sketching maps.");
  await page.getByRole("checkbox").first().check();
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download worksheet"}).click();
  expect((await download).suggestedFilename()).toBe("truedraft-montage.md");
});

test("student saves a story exercise, attaches material to an essay, imports and opens a private reference",async({page})=>{
  await signIn(page,undefined,{to:process.env.TRUEDRAFT_EDITION==="essays"?"/dashboard":"/journey"});
  const essayUrl=await createEssay(page,"A fictional draft.");
  await page.goto("/writing-lab/story");
  await page.getByRole("textbox").first().fill("A synthetic garden volunteering story.");
  await page.getByRole("button",{name:"Save to my material"}).click();
  await expect(page.getByRole("status").filter({hasText:"Saved to your workspace"})).toBeVisible();
  await page.goto("/essays/materials");
  await page.getByRole("button",{name:/Build an evidence bank/}).click();
  await expect(page.getByLabel("Content")).toHaveValue(/synthetic garden/);
  await page.getByLabel("Use material in an essay").selectOption({label:"E2E essay"});
  await page.getByRole("button",{name:"Copy into essay notes"}).click();
  await expect(page.getByRole("status").filter({hasText:"Copied to the selected essay"})).toBeVisible();
  await page.getByLabel("Import private material").setInputFiles({name:"example.txt",mimeType:"text/plain",buffer:Buffer.from("Fictional private source: use concrete evidence.")});
  await expect(page.getByText("1 added; 0 already in your library.")).toBeVisible();
  await page.getByRole("button",{name:/example.txt/}).click();
  await expect(page.getByRole("checkbox",{name:/Allow relevant excerpts/})).not.toBeChecked();
  for(let i=0;i<3;i++){
    const added=await page.request.post("/api/writing-material",{data:{items:Array.from({length:4},(_,j)=>({kind:"story",title:`Fictional story ${i*4+j}`,body:"Synthetic practice evidence.",tags:[],retrievalAllowed:false}))}});
    expect(added.ok()).toBe(true);
  }
  await page.goto("/dashboard");
  await expect(page.locator("main").getByRole("link",{name:/My material & references/})).toContainText("14 saved items");
  await page.goto("/essays/materials");
  await expect(page.getByText("1–10 of 14 items")).toBeVisible();
  await page.getByRole("navigation",{name:"Material pages"}).getByRole("button",{name:"Next"}).click();
  await expect(page.getByText("11–14 of 14 items")).toBeVisible();
  await page.getByRole("button",{name:"Private references",exact:true}).click();
  await expect(page.getByText("1–1 of 1 items")).toBeVisible();
  await page.goto(essayUrl);await expect(page.getByRole("link",{name:"Practice for this prompt"})).toBeVisible();
  await expect(page.getByText(/Characters \(with spaces\)/)).toBeVisible();
  await page.getByText("Prompt workshop · offline", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "Evidence map" })).toBeVisible();
});

test("public exercises are usable on a phone @mobile",async({page})=>{
  await page.goto("/writing-lab");expect(await noHorizontalOverflow(page)).toBe(true);
  await page.locator("main").getByRole("link",{name:"Start with your stories"}).click();
  await expect(page.getByRole("heading",{name:"Build an evidence bank"})).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
});
