-- COPIA DE PRUEBAS · pruebas automáticas (Tarea 22.1, D-055). Ejecutar SOLO en «badulake-pruebas», NUNCA en el real.
-- Se ejecuta después de 01-fallos.sql. Se puede volver a ejecutar sin problema.
--
-- Las pruebas automáticas (app/e2e) crean cuentas inventadas «auto-…@pruebas.badulake.app», hacen los recorridos
-- de una usuaria y se borran al acabar. Dos ayudas que la app real no tiene:
--   1. pruebas_auto_a_hoy: el Modo badulake solo funciona el día del badulake, y la app no deja crear uno con menos
--      de 48 horas. Esta función mueve a «dentro de una hora» un badulake de una cuenta automática.
--   2. pruebas_auto_limpiar: si una prueba se corta a medias, borra lo que quedó de cuentas automáticas antiguas.
-- Las dos se niegan a hacer nada si no existe la marca de la copia (01-fallos.sql) y solo tocan cuentas «auto-».

do $$
begin
  -- Tarea 8.5 (D-059): la base de datos real lleva la marca es_produccion (supabase/marca-real.sql).
  if to_regclass('public.es_produccion') is not null then
    raise exception 'Esta es la base de datos REAL: los scripts de pruebas no se ejecutan aquí.';
  end if;
end $$;

create or replace function public.pruebas_auto_es_cuenta(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.es_copia_de_pruebas)
     and exists (select 1 from auth.users u where u.id = p and u.email like 'auto-%@pruebas.badulake.app');
$$;
revoke execute on function public.pruebas_auto_es_cuenta(uuid) from public, anon, authenticated;

create or replace function public.pruebas_auto_a_hoy(p_badulake uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not public.pruebas_auto_es_cuenta(auth.uid()) then
    raise exception 'Badulake: solo para las pruebas automáticas de la copia' using errcode = 'insufficient_privilege';
  end if;
  update public.badulakes set fecha_hora = now() + interval '1 hour'
    where id = p_badulake and organizadora = auth.uid() and estado = 'publicado';
  return case when found then 'ok' else 'no' end;
end;
$$;
revoke execute on function public.pruebas_auto_a_hoy(uuid) from public, anon;
grant execute on function public.pruebas_auto_a_hoy(uuid) to authenticated;

-- Borra cuentas automáticas de hace más de 2 horas (las de una prueba que esté en marcha no se tocan) y sus badulakes.
create or replace function public.pruebas_auto_limpiar() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  if not exists (select 1 from public.es_copia_de_pruebas) then
    raise exception 'Badulake: solo en la copia de pruebas' using errcode = 'insufficient_privilege';
  end if;
  create temp table if not exists _viejas (id uuid) on commit drop;
  insert into _viejas select id from auth.users
    where email like 'auto-%@pruebas.badulake.app' and created_at < now() - interval '2 hours';
  delete from public.badulakes where organizadora in (select id from _viejas);
  delete from public.inscripciones where persona in (select id from _viejas);
  delete from public.espera where persona in (select id from _viejas);
  delete from auth.users where id in (select id from _viejas);
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.pruebas_auto_limpiar() from public;
grant execute on function public.pruebas_auto_limpiar() to anon, authenticated;
