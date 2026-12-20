-- Run after visitors, forum and projects have been created.
begin;
alter table public.visitors add column if not exists banned boolean not null default false;
alter table public.forum_posts add column if not exists pinned boolean not null default false;
create index if not exists forum_priority on public.forum_posts(pinned desc, created_at desc);

create table if not exists public.forum_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  reporter text not null,
  reason text not null check (char_length(trim(reason)) between 1 and 300),
  status text not null default 'pending' check(status in ('pending','dismissed','returned')),
  created_at timestamptz not null default now()
);
alter table public.forum_reports add column if not exists resolved boolean generated always as (status <> 'pending') stored;
create unique index if not exists report_once on public.forum_reports(post_id,reporter) where status='pending';
create index if not exists report_queue on public.forum_reports(resolved,created_at desc);

create table if not exists public.admin_events (
  id uuid primary key default gen_random_uuid(),
  action text not null, target text not null, created_at timestamptz not null default now()
);
alter table public.admin_events enable row level security;
alter table public.forum_reports enable row level security;
revoke all on public.admin_events, public.forum_reports from public, anon, authenticated;
grant select, insert, update on public.forum_reports to service_role;
grant select, insert on public.admin_events to service_role;

-- Single administrator. Log only operation labels and object identifiers.
create or replace function public.record_management_change() returns trigger
language plpgsql set search_path = public, pg_temp as $$
declare label text; subject text;
begin
  if tg_table_name='visitors' then
    subject := old.email;
    if tg_op='DELETE' then label := '删除账号';
    elsif new.banned is distinct from old.banned then
      label := case when new.banned then '封禁账号' else '解除封禁' end;
    elsif new.member_until is distinct from old.member_until then
      label := case when new.member_until is null then '取消会员' else '会员到期日调整至 ' || new.member_until::date end;
    end if;
  elsif tg_table_name='projects' then
    subject := coalesce(new.title,old.title) || ' · ' || coalesce(new.id,old.id)::text;
    label := case tg_op when 'INSERT' then '新建项目' when 'DELETE' then '删除项目'
      when 'UPDATE' then case
        when to_jsonb(new)->>'status' is distinct from to_jsonb(old)->>'status'
          then case when to_jsonb(new)->>'status'='draft' then '项目转草稿' else '发布项目' end
        when to_jsonb(new)->>'pinned' is distinct from to_jsonb(old)->>'pinned'
          then case when to_jsonb(new)->>'pinned'='true' then '置顶项目' else '取消项目置顶' end
        else '编辑项目' end end;
  elsif tg_table_name='forum_posts' and new.pinned is distinct from old.pinned then
    subject := new.title || ' · ' || new.id::text;
    label := case when new.pinned then '置顶帖子' else '取消帖子置顶' end;
  end if;
  if label is not null then
    insert into public.admin_events(action,target) values (label,subject);
  end if;
  return null;
end $$;
drop trigger if exists log_account_change on public.visitors;
create trigger log_account_change after update of banned,member_until or delete on public.visitors
for each row execute function public.record_management_change();
drop trigger if exists log_project_change on public.projects;
create trigger log_project_change after insert or update or delete on public.projects
for each row execute function public.record_management_change();
drop trigger if exists log_thread_pin on public.forum_posts;
create trigger log_thread_pin after update of pinned on public.forum_posts
for each row execute function public.record_management_change();

-- Lock the post before resolving reports so concurrent reviews cannot overwrite one another.
create or replace function public.review_report(report_id uuid, decision text) returns boolean
language plpgsql set search_path = public, pg_temp as $$
declare pid uuid;
begin
  if decision is null or decision not in ('dismissed','returned') then return false; end if;
  select p.id into pid from public.forum_posts p join public.forum_reports r on r.post_id=p.id
    where r.id=report_id and r.status='pending' for update of p;
  if not found then return false; end if;
  update public.forum_reports set status=decision where id=report_id and status='pending';
  if not found then return false; end if;
  if decision='returned' then
    update public.forum_posts set status='draft', pinned=false where id=pid;
    update public.forum_reports set status=decision where post_id=pid and status='pending';
  end if;
  insert into public.admin_events(action,target) values
    (case when decision='returned' then '举报成立，退回草稿' else '驳回举报' end, '帖子 ' || pid || ' · 举报 ' || report_id);
  return true;
end $$;
revoke execute on function public.review_report(uuid,text) from public, anon, authenticated;
grant execute on function public.review_report(uuid,text) to service_role;
notify pgrst, 'reload schema';
commit;
