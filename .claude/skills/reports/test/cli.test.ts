// reportsCli's activity command keeps the script contract: wrong input exits 2
// with a Try line before any database is opened, and against a scratch
// database a job's re-run says so and writes nothing twice.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { saveLead, savePerson } from "../../customers/customer";
import { applySchema } from "../../data/migrate";
import { scratch, why } from "../../data/test/scratch";

const runner = fileURLToPath(new URL("./run-cli.ts", import.meta.url));
const reports = (args: string[], db = "") =>
  spawnSync(process.execPath, ["--import", "tsx", runner, ...args], { encoding: "utf8", env: { ...process.env, CLI_DB: db } });

test("reports activity refuses wrong input with exit 2 and a Try line, before opening the database", () => {
  for (const [args, said] of [
    [["activity", "12", "--kind", "call", "--titel", "x"], /reports activity: unknown flag --titel/],
  ] as const) {
    const r = reports([...args]);
    assert.equal(r.status, 2, `${args.join(" ")}: ${r.stderr}`);
    assert.equal(r.stdout, "");
    assert.match(r.stderr, said);
    assert.match(r.stderr, /\n {2}Try: /);
  }
});

test("reports activity writes what a job read once: made, already, then changed; a bad kind, time or key is refused", { skip: !process.env.TEST_DATABASE_URL && why }, async () => {
  const t = (await scratch())!;
  try {
    await applySchema(t.db, readFileSync(fileURLToPath(new URL("../../customers/schema.sql", import.meta.url)), "utf8"));
    const ann = await savePerson(t.db, { email: "ann@example.com", name: "Ann", phone: null, source: "Estimate form", at: new Date("2026-10-14T15:00:00Z") }, null);
    const lead = (await saveLead(t.db, { customerId: ann!.id, source: "form", title: "Estimate" }, null))!;
    const call = ["activity", lead, "--kind", "call", "--title", "Left a voicemail", "--source", "their-crm", "--key", "881", "--at", "2026-10-15T14:00:00Z"];

    let r = reports(call, t.url);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, new RegExp(`^reports activity: lead ${lead} \\(Ann\\): call, "Left a voicemail"\\n\\nNext: `));
    r = reports(call, t.url);
    assert.equal(r.stdout, `reports activity: lead ${lead} (Ann) already has that call; left alone\n`);
    r = reports([...call.slice(0, 5), "Spoke for 4 minutes", ...call.slice(6)], t.url);
    assert.match(r.stdout, /call, "Spoke for 4 minutes", changed\n/);
    assert.deepEqual(await t.db.sql`select kind, title, source, external_key, actor::text as actor, happened_at from lead_activities`, [
      { kind: "call", title: "Spoke for 4 minutes", source: "their-crm", external_key: "881", actor: "job", happened_at: new Date("2026-10-15T14:00:00Z") },
    ]);

    for (const [args, said] of [
      [["--kind", "fax", "--title", "x"], /--kind: one of call, /],
      [["--kind", "call"], /--title: what happened/],
      [["--kind", "call", "--title", "x", "--at", "2026-02-30T10:00:00Z"], /--at 2026-02-30T10:00:00Z: an instant with its zone/],
      [["--kind", "call", "--title", "x", "--at", "2026-11-05T14:30"], /--at 2026-11-05T14:30: an instant with its zone/],
      [["--kind", "call", "--title", "x", "--key", "9"], /--key needs --source/],
    ] as const) {
      r = reports(["activity", lead, ...args], t.url);
      assert.equal(r.status, 2, `${args.join(" ")}: ${r.stderr}`);
      assert.match(r.stderr, said);
      assert.match(r.stderr, /\n {2}Try: /);
    }
    r = reports(["activity", "--kind", "call", "--title", "x"], t.url);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /name a lead by its id, or ext:<their id>\n {2}Try: /);
    r = reports(["activity", "999999", "--kind", "call", "--title", "x"], t.url);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /^reports activity: no lead 999999\n {2}Try: /);
    assert.equal((await t.db.sql`select count(*)::int as n from lead_activities`)[0].n, 1, "nothing refused was written");
  } finally {
    await t.drop();
  }
});
