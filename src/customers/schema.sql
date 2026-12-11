-- The project's customers and their notes: one set of rows every app reads.
-- A note the team logs on a submission (the forms list) is on that
-- customer's timeline in the CRM, and one logged in the CRM shows on the
-- submission. Whichever app runs first makes the tables; the other's run
-- then changes nothing.

create table if not exists customers (
  id               bigserial primary key,
  name             text not null,
  email            citext,
  phone            text,
  company          text,
  address          text,
  stage            text not null,
  source           text,
  tags             text[] not null default '{}',
  owner            citext,
  fields           jsonb not null default '{}'::jsonb check (jsonb_typeof(fields) = 'object'),
  notes            text,
  last_contact_at  timestamptz,
  archived_at      timestamptz,
  created_by       citext,
  updated_by       citext,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  -- Merging: the addresses a customer also goes by (the merged record's,
  -- lower case, as data/email.ts stores every address; text[] because pg reads
  -- a citext[] back as a string), so
  -- what the project's other tables hold under those addresses is still theirs,
  -- and on the merged record, the one it went into.
  other_emails text[] not null default '{}',
  merged_into bigint
);

-- Email is unique when present; a customer may have only a phone.
create unique index if not exists customers_email on customers (email) where email is not null;
create index if not exists customers_updated on customers (updated_at desc, id desc);
create index if not exists customers_stage_updated on customers (stage, updated_at desc, id desc);
create index if not exists customers_owner on customers (owner);
create index if not exists customers_tags on customers using gin (tags);
create index if not exists customers_name_trgm on customers using gin (name gin_trgm_ops);
create index if not exists customers_email_trgm on customers using gin ((email::text) gin_trgm_ops);
create index if not exists customers_phone_trgm on customers using gin (phone gin_trgm_ops);
create index if not exists customers_company_trgm on customers using gin (company gin_trgm_ops);
-- The phone match key: its last ten digits, an extension left off
-- (the CRM's src/crm/phone.ts says why).
create index if not exists customers_phone_match on customers ((right(regexp_replace(regexp_replace(phone, '[[:space:]]*(ext|extension|x|#)[.:[:space:]]*[0-9]+[[:space:]]*$', '', 'i'), '[^0-9]', '', 'g'), 10)));

create table if not exists customer_notes (
  id           bigserial primary key,
  customer_id  bigint not null references customers (id) on delete cascade,
  kind         text not null default 'note' check (kind in ('note', 'call', 'email', 'meeting', 'text')),
  body         text not null,
  author       citext,
  happened_at  timestamptz not null default now(),
  created_at   timestamptz not null default now()
);

create index if not exists customer_notes_customer on customer_notes (customer_id, happened_at desc, id desc);

create index if not exists customers_other_emails on customers using gin (other_emails);
-- The CRM list's order: most recent contact first, one never contacted by when they were added.
create index if not exists customers_contact_order on customers ((coalesce(last_contact_at, created_at)) desc, id desc);

comment on table customers is 'One row per customer, keyed by email when there is one (unique, case-blind). fields holds the custom fields crm.config.json declares. Archived, never deleted, from the CRM.';
comment on column customers.owner is 'Who looks after this customer: usually a team member''s email.';
comment on column customers.last_contact_at is 'The latest call, email, meeting or text noted, or when the person first got in touch.';
comment on table customer_notes is 'A customer''s timeline: notes, calls, emails, meetings and texts, with who wrote them and when they happened.';
comment on column customers.other_emails is 'Other addresses this customer goes by, from a merge: matched everywhere their email is.';
comment on column customers.merged_into is 'The customer this record was merged into; set on the archived duplicate.';

-- The custom fields the CRM declares (crm.config.json's fields), kept here by
-- the CRM at every start and deploy, so any app that saves a person
-- (customer.ts savePerson) fills them from form answers of the same key.
create table if not exists customer_fields (
  key        text primary key,
  label      text not null,
  type       text not null,
  options    text[] not null default '{}',
  position   int not null default 0
);
comment on table customer_fields is 'The custom fields customers.fields holds, as the CRM declares them: savePerson fills them from form answers of the same key.';

-- A lead: one enquiry from a customer, as Pipedrive's leads and Jobber's
-- requests are. A form submission makes one as it comes in, an online
-- booking one, and the team adds one for a phone call. Open until it is
-- converted to a deal (the CRM's, deal_id) or archived with a reason. No
-- foreign key to a deal or a submission: an app without them still keeps
-- its leads.
create table if not exists leads (
  id               bigserial primary key,
  customer_id      bigint not null references customers (id) on delete cascade,
  source           text not null check (source in ('form', 'booking', 'phone', 'walk_in', 'referral', 'other')),
  submission_id    bigint,
  booking_id       bigint,
  title            text not null,
  notes            text,
  owner            citext,
  status           text not null default 'open' check (status in ('open', 'converted', 'archived')),
  archived_reason  text,
  deal_id          bigint,
  created_by       citext,
  updated_by       citext,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
-- Where the lead got to, whichever CRM is keeping track: this one, or the client's own, read by a
-- daily job (references/daily-numbers.md). `outcome` is our word; `external_status` is theirs.
alter table leads add column if not exists outcome text check (outcome in ('appointment_set', 'showed', 'no_show', 'sold', 'lost'));
alter table leads add column if not exists sold_cents bigint check (sold_cents >= 0);
alter table leads add column if not exists external_id text;
alter table leads add column if not exists external_status text;
alter table leads add column if not exists external_url text;
alter table leads add column if not exists external_synced_at timestamptz;
create unique index if not exists leads_external on leads (external_id) where external_id is not null;
create unique index if not exists leads_submission on leads (submission_id) where submission_id is not null;
create unique index if not exists leads_booking on leads (booking_id) where booking_id is not null;
create index if not exists leads_status_recent on leads (status, created_at desc, id desc);
create index if not exists leads_customer on leads (customer_id, created_at desc);
-- A note is about the person (lead_id null: it shows on every enquiry of theirs) or about one enquiry.
alter table customer_notes add column if not exists lead_id bigint references leads (id) on delete set null;
create index if not exists customer_notes_lead on customer_notes (lead_id, happened_at desc, id desc) where lead_id is not null;

-- What happened to a lead, in order: its status changing here, and whatever a job reads from the
-- client's own CRM or phone system (a call, an appointment, a sale). The team's own words are
-- customer_notes. A job writes each thing once: the same source and external_key updates the row.
create table if not exists lead_activities (
  id            bigserial primary key,
  lead_id       bigint not null references leads (id) on delete cascade,
  kind          text not null check (kind in ('call', 'email', 'text', 'meeting', 'appointment', 'status_change', 'sale', 'note')),
  title         text not null,
  body          text,
  source        text not null default 'team',
  external_key  text,
  actor         citext,
  happened_at   timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists lead_activities_once on lead_activities (lead_id, source, external_key) where external_key is not null;
create index if not exists lead_activities_recent on lead_activities (lead_id, happened_at desc, id desc);
comment on table lead_activities is 'A lead''s timeline: status changes made here, and calls, appointments and sales a job read from another system. source says where from (team, or the system''s name); external_key is that system''s id for it.';
comment on column customer_notes.lead_id is 'The enquiry this note is about; null when it is about the person.';
comment on table leads is 'One enquiry from a customer: from a form, an online booking, or added by the team. Open until converted to a deal or archived with a reason.';
