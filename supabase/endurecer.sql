-- Repaso de seguridad (Tarea 8.5, D-059). Ejecutado en la copia y en la real el 12/12/2026.
-- Arreglos leves de la auditoría externa (una IA auditora, sin acceso a nada más que el código):
-- 1. Si se borra una cuenta desde el panel de Supabase, su badulake se queda sin organizadora (null)
--    y «null <> auth.uid()» no frenaba: cualquiera podría cancelarlo o abrir el Modo badulake.
--    Ahora se compara con «is distinct from», que con null sí dice «no es la organizadora».
create or replace function public.dia_permitido(b public.badulakes) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when auth.uid() is null then 'sin_sesion'
    when b.id is null then 'no_existe'
    when b.organizadora is distinct from auth.uid() then 'no_organizadora'
    when public.estoy_suspendida() then 'suspendida'
    when b.estado <> 'publicado' or b.oculto then 'no_disponible'
    when now() < b.fecha_hora - interval '2 hours' or now() > b.fecha_hora + interval '1 day'
      then 'fuera_de_hora'
    else 'ok'
  end;
$$;
revoke execute on function public.dia_permitido(public.badulakes) from public, anon, authenticated;

create or replace function public.cancelar_mi_badulake(p_badulake uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  b public.badulakes;
begin
  if auth.uid() is null then
    raise exception 'Badulake: hace falta iniciar sesión' using errcode = 'insufficient_privilege';
  end if;
  select * into b from public.badulakes where id = p_badulake for update;
  if not found or b.organizadora is distinct from auth.uid() or b.estado <> 'publicado' or b.fecha_hora <= now() then
    return 'no_disponible';
  end if;
  perform public.cancelar(b.id, 'organizadora');
  return 'ok';
end;
$$;
revoke execute on function public.cancelar_mi_badulake(uuid) from public, anon;
grant execute on function public.cancelar_mi_badulake(uuid) to authenticated;

-- 2. Las funciones nuevas nacen cerradas de verdad. En Postgres, quitar el permiso a «cualquiera»
--    (PUBLIC) «in schema public» no sirve: hay que quitarlo en general. Hoy cada función ya lo
--    quita a mano; esto protege a las que se creen en el futuro y se olviden.
alter default privileges for role postgres revoke execute on functions from public;

-- 3. Avisos en el móvil (solo en la copia, D-050): la dirección de avisos solo puede ser de los
--    servicios de avisos de verdad (Google, Mozilla, Apple y Microsoft). Antes valía cualquier web
--    con https, y el servidor le mandaría peticiones. En la real la tabla aún no existe: no se toca.
do $$
begin
  if to_regclass('public.push_suscripciones') is not null then
    alter table public.push_suscripciones drop constraint if exists push_suscripciones_servicio;
    alter table public.push_suscripciones add constraint push_suscripciones_servicio check (endpoint ~
      '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/')
      not valid;
  end if;
end $$;
