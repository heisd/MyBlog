-- AI assistant history (member-only chat threads).
--
-- Apply this file in the Supabase SQL editor before conversation history can
-- be saved in production. Until it is applied, POST /api/assistant/chat still
-- answers, but nothing is stored and the history endpoints return
-- MIGRATION_REQUIRED.
--
-- owner_key is the visitor's email, or the literal '__admin__' for the site
-- admin (who has no visitors row). Messages cascade-delete with their thread.
-- Deleting a visitor from the admin API also deletes that email's threads.
--
-- The Express API uses the Supabase service role, which bypasses RLS, and
-- still filters every query by the logged-in owner. RLS covers direct access
-- with the anon or authenticated key:
--   * anon has no grants and no policy
--   * an authenticated JWT can read and write only rows whose owner_key
--     equals its email claim
-- Admin threads ('__admin__') are never equal to an email claim, so only the
-- API, after a valid admin session, can see them.

create table if not exists assistant_conversations (
  id uuid primary key default gen_random_uuid(),
  owner_key text not null,
  title text not null default '新对话',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (char_length(owner_key) between 1 and 320),
  check (char_length(title) between 1 and 80)
);

create table if not exists assistant_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references assistant_conversations(id) on delete cascade,
  owner_key text not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now(),
  check (char_length(owner_key) between 1 and 320),
  check (char_length(content) <= 20000)
);

create index if not exists assistant_conversations_owner_updated_idx
  on assistant_conversations (owner_key, updated_at desc);

create index if not exists assistant_messages_conversation_idx
  on assistant_messages (conversation_id, created_at);

alter table assistant_conversations enable row level security;
alter table assistant_messages enable row level security;
alter table assistant_conversations force row level security;
alter table assistant_messages force row level security;

revoke all on table assistant_conversations from public, anon;
revoke all on table assistant_messages from public, anon;
grant select, insert, update, delete on table assistant_conversations to authenticated;
grant select, insert, update, delete on table assistant_messages to authenticated;

drop policy if exists assistant_conversations_owner_all on assistant_conversations;
create policy assistant_conversations_owner_all
  on assistant_conversations
  for all
  to authenticated
  using (owner_key = coalesce(auth.jwt() ->> 'email', ''))
  with check (owner_key = coalesce(auth.jwt() ->> 'email', ''));

drop policy if exists assistant_messages_owner_all on assistant_messages;
create policy assistant_messages_owner_all
  on assistant_messages
  for all
  to authenticated
  using (
    owner_key = coalesce(auth.jwt() ->> 'email', '')
    and exists (
      select 1
      from assistant_conversations c
      where c.id = conversation_id
        and c.owner_key = assistant_messages.owner_key
    )
  )
  with check (
    owner_key = coalesce(auth.jwt() ->> 'email', '')
    and exists (
      select 1
      from assistant_conversations c
      where c.id = conversation_id
        and c.owner_key = assistant_messages.owner_key
    )
  );

comment on table assistant_conversations is
  'Member AI assistant threads. owner_key is the visitor email, or __admin__ for the site admin.';
comment on table assistant_messages is
  'Messages belonging to one assistant thread and the same owner_key.';

notify pgrst, 'reload schema';
