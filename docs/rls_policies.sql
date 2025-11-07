alter table public.users enable row level security;
alter table public.timesheets enable row level security;
create policy users_select_self on public.users for select using ( auth.uid() = id );
create policy users_update_self on public.users for update using ( auth.uid() = id );
create policy ts_insert_self on public.timesheets for insert with check ( auth.uid() = freelancer_id );
create policy ts_select_self on public.timesheets for select using ( auth.uid() = freelancer_id );
create policy ts_update_self_pending on public.timesheets for update using ( auth.uid() = freelancer_id and status in ('draft','pending') );
create policy ts_pm_select_all on public.timesheets for select using ( exists (select 1 from public.users u where u.id = auth.uid() and u.role in ('pm','admin')) );
create policy ts_pm_update_all on public.timesheets for update using ( exists (select 1 from public.users u where u.id = auth.uid() and u.role in ('pm','admin')) );
