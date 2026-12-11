// A lead's timeline: what happened to it, in order. A status changed here is
// written by setLeadOutcome (customer.ts); a job that reads the client's own
// CRM or phone system writes what it finds with saveLeadActivity, once each:
// the same source and key again updates the row. The team's own words are
// notes (notes.ts).
import type { Db } from "../data/db";

export const ACTIVITY_KINDS = ["call", "email", "text", "meeting", "appointment", "status_change", "sale", "note"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];
export const ACTIVITY_LABELS: Record<ActivityKind, string> = {
  call: "Call", email: "Email", text: "Text", meeting: "Meeting", appointment: "Appointment", status_change: "Status", sale: "Sale", note: "Note",
};
export const pickActivityKind = (v: unknown): ActivityKind | null => (ACTIVITY_KINDS.includes(v as ActivityKind) ? (v as ActivityKind) : null);

export type Activity = { id: string; lead_id: string; kind: ActivityKind; title: string; body: string | null; source: string; external_key: string | null; actor: string | null; happened_at: Date };

/**
 * Something that happened to a lead. `source` is where it was read from ("team" when it was
 * recorded here, by a person or a job), `key` that system's id for it. `at` is an instant, or now. Null when no lead has that id.
 */
export async function saveLeadActivity(
  db: Db,
  leadId: string,
  a: { kind: ActivityKind; title: string; body?: string | null; source?: string; key?: string | null; at?: Date | string | null },
  actor: string | null,
): Promise<Activity | null> {
  const title = a.title.trim().slice(0, 200);
  if (!title) return null;
  const [row] = await db.sql<Activity>`
    insert into lead_activities (lead_id, kind, title, body, source, external_key, actor, happened_at)
    select id, ${a.kind}, ${title}, ${a.body?.trim().slice(0, 10_000) || null}, ${a.source?.trim() || "team"}, ${a.key?.trim() || null}, ${actor}::citext,
           coalesce(${a.at ? new Date(a.at).toISOString() : null}::timestamptz, now())
    from leads where id = ${leadId}::bigint
    on conflict (lead_id, source, external_key) where external_key is not null
    do update set kind = excluded.kind, title = excluded.title, body = excluded.body, happened_at = excluded.happened_at, updated_at = now()
    returning id::text as id, lead_id::text as lead_id, kind, title, body, source, external_key, actor::text as actor, happened_at`;
  return row ?? null;
}

export function listLeadActivities(db: Db, leadId: string, limit = 100): Promise<Activity[]> {
  return db.sql<Activity>`
    select id::text as id, lead_id::text as lead_id, kind, title, body, source, external_key, actor::text as actor, happened_at
    from lead_activities where lead_id = ${leadId}::bigint order by happened_at desc, id desc limit ${limit}`;
}
