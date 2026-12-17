-- 내 냉장고 테이블. Supabase의 SQL Editor에 전체를 붙여넣고 한 번 실행한다.
begin;

create table public.fridge_items (
  id uuid primary key default gen_random_uuid(),
  -- 화면이 보내지 않고 DB가 로그인한 계정으로 채운다.
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 30),
  expires_on date,
  -- use_by: 소비기한, sell_by: 유통기한. 모를 때 안전한 소비기한이 기본값이다.
  expiry_kind text not null default 'use_by' check (expiry_kind in ('use_by', 'sell_by')),
  memo text not null default '' check (char_length(memo) <= 100),
  created_at timestamptz not null default now()
);

create index fridge_items_user_id_idx on public.fridge_items (user_id);

-- 로그인하지 않은 사람(anon)은 아무것도 할 수 없다.
-- 로그인한 사람도 id, user_id, created_at은 직접 정하거나 바꿀 수 없다.
revoke all on public.fridge_items from anon, authenticated;
grant select, delete on public.fridge_items to authenticated;
grant insert (name, expires_on, expiry_kind, memo) on public.fridge_items to authenticated;
grant update (name, expires_on, expiry_kind, memo) on public.fridge_items to authenticated;

-- 본인이 넣은 재료만 보고 고칠 수 있다.
alter table public.fridge_items enable row level security;

create policy "본인 재료 보기" on public.fridge_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 재료 추가" on public.fridge_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 재료 수정" on public.fridge_items
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "본인 재료 삭제" on public.fridge_items
  for delete to authenticated using ((select auth.uid()) = user_id);

commit;
