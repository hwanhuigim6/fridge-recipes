-- 저장한 요리와 요리 기록 테이블. Supabase의 SQL Editor에 전체를 붙여넣고 한 번 실행한다.
begin;

-- 저장한 요리. 레시피는 DB에 없으므로 recipe_id는 recipes.json의 id를 가리킨다.
create table public.favorites (
  -- 화면이 보내지 않고 DB가 로그인한 계정으로 채운다.
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipe_id integer not null check (recipe_id > 0),
  created_at timestamptz not null default now(),
  -- 같은 요리를 두 번 저장할 수 없다.
  primary key (user_id, recipe_id)
);

-- 요리 기록. 같은 요리를 여러 번 해 먹을 수 있으므로 기록마다 id가 있다.
create table public.cook_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipe_id integer not null check (recipe_id > 0),
  cooked_on date not null,
  -- 별점을 매기지 않았으면 비워 둔다.
  rating smallint check (rating between 1 and 5),
  memo text not null default '' check (char_length(memo) <= 100),
  created_at timestamptz not null default now()
);

create index cook_logs_user_id_cooked_on_idx on public.cook_logs (user_id, cooked_on desc);

-- 로그인하지 않은 사람(anon)은 아무것도 할 수 없다.
-- 로그인한 사람도 id, user_id, created_at은 직접 정하거나 바꿀 수 없다.
revoke all on public.favorites, public.cook_logs from anon, authenticated;
grant select, delete on public.favorites, public.cook_logs to authenticated;
grant insert (recipe_id) on public.favorites to authenticated;
grant insert (recipe_id, cooked_on, rating, memo) on public.cook_logs to authenticated;
grant update (cooked_on, rating, memo) on public.cook_logs to authenticated;

-- 본인이 저장하고 기록한 것만 보고 고칠 수 있다.
alter table public.favorites enable row level security;
alter table public.cook_logs enable row level security;

create policy "본인이 저장한 요리 보기" on public.favorites
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인이 저장한 요리 추가" on public.favorites
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인이 저장한 요리 삭제" on public.favorites
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "본인 요리 기록 보기" on public.cook_logs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 요리 기록 추가" on public.cook_logs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 요리 기록 수정" on public.cook_logs
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "본인 요리 기록 삭제" on public.cook_logs
  for delete to authenticated using ((select auth.uid()) = user_id);

commit;
