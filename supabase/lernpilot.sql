-- LernPilot: Konten mit Einmal-Codes (ein Code gilt nur auf einem Gerät)
-- So geht's: Supabase öffnen -> "SQL Editor" -> "New query" -> dieses Skript einfügen.
-- WICHTIG: Ersetze unten in der letzten Zeile DEIN-ADMIN-CODE durch deinen Admin-Code
-- (derselbe wie bei Tintenheft). Dann auf "Run" drücken. Das Skript darf mehrmals laufen.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.lp_codes (
  id bigserial primary key,
  name text not null,
  name_id text not null,
  code_hash text not null unique,
  device text,
  erstellt timestamptz not null default now(),
  am timestamptz,
  zuletzt timestamptz,
  version text,
  stats jsonb not null default '{}'::jsonb,
  zaehler jsonb not null default '{}'::jsonb,
  verlauf jsonb not null default '[]'::jsonb
);
create table if not exists public.lp_settings (
  id int primary key default 1 check (id = 1),
  admin_hash text not null
);
-- Niemand darf die Tabellen direkt lesen oder ändern, nur über die Funktionen unten.
alter table public.lp_codes enable row level security;
alter table public.lp_settings enable row level security;
revoke all on public.lp_codes, public.lp_settings from anon, authenticated;

create or replace function public.lp_norm(t text) returns text language sql immutable as
$$ select regexp_replace(upper(coalesce(t,'')), '[^A-Z0-9]', '', 'g') $$;
create or replace function public.lp_hash(t text) returns text language sql immutable
set search_path = public, extensions as
$$ select encode(extensions.digest('lernpilot|' || public.lp_norm(t), 'sha256'), 'hex') $$;
create or replace function public.lp_name_id(t text) returns text language sql immutable as
$$ select lower(regexp_replace(trim(coalesce(t,'')), '\s+', ' ', 'g')) $$;
create or replace function public.lp_is_admin(p_admin text) returns boolean language sql stable security definer
set search_path = public, extensions as
$$ select exists(select 1 from public.lp_settings where admin_hash = public.lp_hash(p_admin)) $$;

-- Code einlösen: ok | ungueltig | name | benutzt
create or replace function public.lp_redeem(p_code text, p_name text, p_device text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare r public.lp_codes;
begin
  select * into r from public.lp_codes where code_hash = public.lp_hash(p_code);
  if not found then return 'ungueltig'; end if;
  if r.name_id <> public.lp_name_id(p_name) then return 'name'; end if;
  if r.device is not null and r.device <> p_device then return 'benutzt'; end if;
  update public.lp_codes set device = p_device, am = coalesce(am, now()), zuletzt = now() where id = r.id;
  return 'ok';
end $$;

-- Prüfen, ob ein Code auf diesem Gerät noch gilt: ok | ungueltig | benutzt
create or replace function public.lp_check(p_code text, p_device text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare r public.lp_codes;
begin
  select * into r from public.lp_codes where code_hash = public.lp_hash(p_code);
  if not found then return 'ungueltig'; end if;
  if r.device is distinct from p_device then return 'benutzt'; end if;
  return 'ok';
end $$;

-- Aktivität melden (nur Zahlen, keine Inhalte)
create or replace function public.lp_ping(p_code text, p_device text, p_event text, p_stats jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare e text := left(coalesce(p_event,''), 30);
begin
  update public.lp_codes set
    zuletzt = now(),
    version = left(p_stats->>'version', 20),
    stats = coalesce(p_stats, '{}'::jsonb),
    zaehler = jsonb_set(zaehler, array[e], to_jsonb(coalesce((zaehler->>e)::int, 0) + 1)),
    verlauf = (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
      select x from jsonb_array_elements(jsonb_build_array(jsonb_build_object('t', now(), 'e', e)) || verlauf) with ordinality as v(x, n)
      order by n limit 15) s)
  where code_hash = public.lp_hash(p_code) and device = p_device;
  return case when found then 'ok' else 'ungueltig' end;
end $$;

-- Admin: neuen Code erstellen (wird nur einmal im Klartext zurückgegeben)
create or replace function public.lp_admin_create(p_admin text, p_name text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; i int;
begin
  if not public.lp_is_admin(p_admin) then return 'verboten'; end if;
  if trim(coalesce(p_name,'')) = '' then return 'name fehlt'; end if;
  loop
    c := '';
    for i in 1..12 loop
      c := c || substr(a, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % length(a)), 1);
      if i in (4, 8) then c := c || '-'; end if;
    end loop;
    exit when not exists(select 1 from public.lp_codes where code_hash = public.lp_hash(c));
  end loop;
  insert into public.lp_codes(name, name_id, code_hash) values (regexp_replace(trim(p_name), '\s+', ' ', 'g'), public.lp_name_id(p_name), public.lp_hash(c));
  return c;
end $$;

create or replace function public.lp_admin_list(p_admin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.lp_is_admin(p_admin) then return jsonb_build_object('fehler', 'verboten'); end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'erstellt', erstellt, 'benutzt', device is not null,
    'am', am, 'zuletzt', zuletzt, 'version', version, 'stats', stats, 'zaehler', zaehler, 'verlauf', verlauf)
    order by zuletzt desc nulls last, erstellt desc) from public.lp_codes), '[]'::jsonb);
end $$;

create or replace function public.lp_admin_reset(p_admin text, p_id bigint) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.lp_is_admin(p_admin) then return 'verboten'; end if;
  update public.lp_codes set device = null where id = p_id;
  return 'ok';
end $$;

create or replace function public.lp_admin_delete(p_admin text, p_id bigint) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.lp_is_admin(p_admin) then return 'verboten'; end if;
  delete from public.lp_codes where id = p_id;
  return 'ok';
end $$;

revoke execute on function public.lp_is_admin(text) from public, anon, authenticated;
grant execute on function public.lp_redeem(text,text,text), public.lp_check(text,text), public.lp_ping(text,text,text,jsonb),
  public.lp_admin_create(text,text), public.lp_admin_list(text), public.lp_admin_reset(text,bigint), public.lp_admin_delete(text,bigint)
  to anon, authenticated;

-- Admin-Code festlegen: DEIN-ADMIN-CODE ersetzen (Groß-/Kleinschreibung und Bindestriche sind egal)
insert into public.lp_settings(id, admin_hash) values (1, public.lp_hash('DEIN-ADMIN-CODE'))
  on conflict (id) do update set admin_hash = excluded.admin_hash;

-- ===== Kostenlose KI (Teil 2): Zähler pro Konto und Tag =====
-- Wird nur von der Edge Function "lernpilot-ki" aufgerufen (mit dem geheimen Service-Schlüssel).
create table if not exists public.lp_ki (
  tag date not null default current_date,
  wer text not null,
  n int not null default 0,
  primary key (tag, wer)
);
alter table public.lp_ki enable row level security;
revoke all on public.lp_ki from anon, authenticated;

-- ok | ungueltig | limit
create or replace function public.lp_ki_use(p_code text, p_device text, p_admin text, p_limit int) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare w text; c int;
begin
  if coalesce(p_admin,'') <> '' and public.lp_is_admin(p_admin) then w := 'admin';
  else
    select code_hash into w from public.lp_codes where code_hash = public.lp_hash(p_code) and device = p_device;
    if w is null then return 'ungueltig'; end if;
  end if;
  insert into public.lp_ki(tag, wer, n) values (current_date, w, 1)
    on conflict (tag, wer) do update set n = public.lp_ki.n + 1 returning n into c;
  if w <> 'admin' and c > p_limit then return 'limit'; end if;
  delete from public.lp_ki where tag < current_date - 7;
  return 'ok';
end $$;
revoke execute on function public.lp_ki_use(text,text,text,int) from public, anon, authenticated;
grant execute on function public.lp_ki_use(text,text,text,int) to service_role;

-- ===== Vorschläge und Feedback (Teil 3) =====
create table if not exists public.lp_feedback (
  id bigserial primary key,
  am timestamptz not null default now(),
  name text not null,
  art text not null,
  text text not null,
  version text,
  erledigt boolean not null default false
);
alter table public.lp_feedback enable row level security;
revoke all on public.lp_feedback from anon, authenticated;

-- ok | ungueltig | leer | zuviel
create or replace function public.lp_feedback_send(p_code text, p_device text, p_kind text, p_message text, p_version text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare n text;
begin
  select name into n from public.lp_codes where code_hash = public.lp_hash(p_code) and device = p_device;
  if n is null then return 'ungueltig'; end if;
  if trim(coalesce(p_message,'')) = '' then return 'leer'; end if;
  if (select count(*) from public.lp_feedback where name = n and am > now() - interval '1 day') >= 20 then return 'zuviel'; end if;
  insert into public.lp_feedback(name, art, text, version)
    values (n, left(coalesce(nullif(p_kind,''),'Vorschlag'), 30), left(p_message, 2000), left(p_version, 20));
  return 'ok';
end $$;

create or replace function public.lp_admin_feedback(p_admin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.lp_is_admin(p_admin) then return jsonb_build_object('fehler', 'verboten'); end if;
  return coalesce((select jsonb_agg(to_jsonb(f) order by f.erledigt, f.am desc) from public.lp_feedback f), '[]'::jsonb);
end $$;

create or replace function public.lp_admin_feedback_set(p_admin text, p_id bigint, p_done boolean) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.lp_is_admin(p_admin) then return 'verboten'; end if;
  update public.lp_feedback set erledigt = p_done where id = p_id;
  return 'ok';
end $$;

create or replace function public.lp_admin_feedback_delete(p_admin text, p_id bigint) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.lp_is_admin(p_admin) then return 'verboten'; end if;
  delete from public.lp_feedback where id = p_id;
  return 'ok';
end $$;

grant execute on function public.lp_feedback_send(text,text,text,text,text), public.lp_admin_feedback(text),
  public.lp_admin_feedback_set(text,bigint,boolean), public.lp_admin_feedback_delete(text,bigint) to anon, authenticated;

-- ===== Daten pro Konto in der Cloud (Teil 4) =====
-- Die Daten kommen schon verschlüsselt an (Schlüssel aus Code und Name, nur auf dem Gerät bekannt).
-- Auch Jannis als Betreiber kann sie nicht lesen.
create table if not exists public.lp_daten (
  wer text primary key,
  daten text not null,
  stand bigint not null,
  am timestamptz not null default now()
);
alter table public.lp_daten enable row level security;
revoke all on public.lp_daten from anon, authenticated;

create or replace function public.lp_daten_wer(p_code text, p_device text, p_admin text, p_name text) returns text
language plpgsql stable security definer set search_path = public, extensions as $$
declare w text;
begin
  if coalesce(p_admin,'') <> '' then
    if public.lp_is_admin(p_admin) then return 'admin:' || public.lp_name_id(p_name); end if;
    return null;
  end if;
  select 'code:' || code_hash into w from public.lp_codes where code_hash = public.lp_hash(p_code) and device = p_device;
  return w;
end $$;
revoke execute on function public.lp_daten_wer(text,text,text,text) from public, anon, authenticated;

-- ok | ungueltig | zugross
create or replace function public.lp_daten_save(p_code text, p_device text, p_admin text, p_name text, p_daten text, p_stand bigint) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare w text := public.lp_daten_wer(p_code, p_device, p_admin, p_name);
begin
  if w is null then return 'ungueltig'; end if;
  if length(p_daten) > 30000000 then return 'zugross'; end if;
  insert into public.lp_daten(wer, daten, stand, am) values (w, p_daten, p_stand, now())
    on conflict (wer) do update set daten = excluded.daten, stand = excluded.stand, am = now();
  return 'ok';
end $$;

-- {stand, daten} | {stand:0} | {fehler}
create or replace function public.lp_daten_load(p_code text, p_device text, p_admin text, p_name text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare w text := public.lp_daten_wer(p_code, p_device, p_admin, p_name); r public.lp_daten;
begin
  if w is null then return jsonb_build_object('fehler', 'ungueltig'); end if;
  select * into r from public.lp_daten where wer = w;
  if not found then return jsonb_build_object('stand', 0); end if;
  return jsonb_build_object('stand', r.stand, 'daten', r.daten, 'am', r.am);
end $$;

-- Beim Löschen eines Codes auch seine Daten löschen
create or replace function public.lp_admin_delete(p_admin text, p_id bigint) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.lp_is_admin(p_admin) then return 'verboten'; end if;
  delete from public.lp_daten where wer = (select 'code:' || code_hash from public.lp_codes where id = p_id);
  delete from public.lp_codes where id = p_id;
  return 'ok';
end $$;

grant execute on function public.lp_daten_save(text,text,text,text,text,bigint), public.lp_daten_load(text,text,text,text) to anon, authenticated;
