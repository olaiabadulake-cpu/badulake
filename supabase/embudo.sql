-- Embudo sin cookies (Tarea 15.2, D-061). Ejecutado en la copia y en la real el 12/12/2026.
-- Visitas → cuentas → apuntes → personas que han ido. Las visitas las cuenta Vercel Web Analytics
-- (sin cookies); el resto, la base de datos. Solo números por mes: ni quién, ni qué badulake.
-- Las inscripciones se borran a los 30 días (D-024), así que se cuentan al crearse.
create table if not exists public.embudo_mes (
  mes date primary key,
  cuentas int not null default 0,
  apuntes int not null default 0
);
alter table public.embudo_mes enable row level security;
revoke all on public.embudo_mes from anon, authenticated;

create or replace function public.embudo_sumar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.embudo_mes (mes, cuentas, apuntes)
  values (date_trunc('month', now())::date,
          case when tg_table_name = 'perfiles' then 1 else 0 end,
          case when tg_table_name = 'inscripciones' then 1 else 0 end)
  on conflict (mes) do update set
    cuentas = public.embudo_mes.cuentas + excluded.cuentas,
    apuntes = public.embudo_mes.apuntes + excluded.apuntes;
  return null;
end $$;
revoke execute on function public.embudo_sumar() from public, anon, authenticated;

drop trigger if exists embudo_cuentas on public.perfiles;
create trigger embudo_cuentas after insert on public.perfiles for each row execute function public.embudo_sumar();
drop trigger if exists embudo_apuntes on public.inscripciones;
create trigger embudo_apuntes after insert on public.inscripciones for each row execute function public.embudo_sumar();

-- Lo que ya había antes de hoy (una sola vez; si se vuelve a ejecutar no suma dos veces).
insert into public.embudo_mes (mes, cuentas, apuntes)
select coalesce(pc.m, pa.m), coalesce(pc.c, 0), coalesce(pa.a, 0)
from (select date_trunc('month', creado_en)::date as m, count(*)::int as c from public.perfiles group by 1) pc
full join (select date_trunc('month', creada_en)::date as m, count(*)::int as a from public.inscripciones group by 1) pa
  on pa.m = pc.m
on conflict (mes) do nothing;

-- Para el panel del equipo: los últimos 12 meses. «Han ido» = personas que ya pueden organizar
-- por haber ido a un badulake (registro permanente, D-038), por el mes en que fueron por primera vez.
create or replace function public.equipo_embudo()
returns table (mes date, cuentas int, apuntes int, han_ido int)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.soy_equipo() then
    raise exception 'Badulake: solo el equipo' using errcode = 'insufficient_privilege';
  end if;
  return query
  with meses as (
    select generate_series(date_trunc('month', now()) - interval '11 months', date_trunc('month', now()), interval '1 month')::date as m
  )
  select ms.m,
         coalesce(e.cuentas, 0),
         coalesce(e.apuntes, 0),
         (select count(*)::int from public.permiso_organizar o
           where o.origen = 'asistencia' and date_trunc('month', o.desde)::date = ms.m)
  from meses ms left join public.embudo_mes e on e.mes = ms.m
  order by ms.m desc;
end $$;
revoke execute on function public.equipo_embudo() from public, anon;
grant execute on function public.equipo_embudo() to authenticated;
