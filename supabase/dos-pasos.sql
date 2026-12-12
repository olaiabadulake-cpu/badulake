-- Verificación en dos pasos (Tarea 8.5, D-065). Se ejecuta después de logica-al-codigo.sql.
-- Quien la activa (en «Mi cuenta») tiene que escribir, además de la contraseña, el código de 6 cifras
-- de una app del móvil. Mientras no lo escriba, su sesión es «de un paso» (aal1) y la base de datos
-- no le deja ver ni hacer NADA, aunque alguien se salte la app y llame a la base de datos directamente:
-- antes de cada petición se comprueba (función de «antes de cada petición» del servidor de la API).
-- Quien no la tiene activada no nota nada.

-- ¿Esta sesión ha hecho todos los pasos que tiene activados?
create or replace function public.dos_pasos_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
      or not exists (
        select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'
      );
$$;
revoke execute on function public.dos_pasos_ok() from public, anon;
grant execute on function public.dos_pasos_ok() to authenticated;

-- Antes de cada petición a la API (tablas y funciones, todas a la vez): una sesión con cuenta a la
-- que le falta el código se rechaza. Las visitas sin cuenta (anon) no se tocan.
create or replace function public.antes_de_cada_peticion() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if coalesce(current_setting('request.jwt.claims', true), '') <> ''
     and (current_setting('request.jwt.claims', true)::jsonb ->> 'role') = 'authenticated'
     and not public.dos_pasos_ok() then
    raise exception 'Badulake: falta el código de la verificación en dos pasos' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public.antes_de_cada_peticion() from public;
grant execute on function public.antes_de_cada_peticion() to anon, authenticated;

alter role authenticator set pgrst.db_pre_request = 'public.antes_de_cada_peticion';
notify pgrst, 'reload config';
