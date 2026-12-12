-- La lista de badulakes aguanta aunque haya miles (Tarea 16.2, D-070). Se ejecuta después de dos-pasos.sql.
-- Antes la web pedía TODOS los badulakes futuros y buscaba la zona en la web: con 3.000 en la copia,
-- la lista fallaba siempre (la pregunta de «mis inscripciones» llevaba todos los identificadores en
-- la dirección y era demasiado larga) y, además, Supabase no devuelve más de 1.000 filas, así que
-- los demás no salían. Ahora la base de datos busca y devuelve solo los próximos (200 como mucho).

-- Minúsculas y sin tildes, igual que normalize() de app/src/lib/provincias.ts («Gràcia» = «gracia»).
create or replace function public.sin_tildes(p text) returns text
language sql immutable parallel safe set search_path = '' as $$
  select lower(translate(coalesce(p, ''),
    'ÁÀÂÄÃÅÉÈÊËÍÌÎÏÓÒÔÖÕÚÙÛÜÑÇáàâäãåéèêëíìîïóòôöõúùûüñç',
    'AAAAAAEEEEIIIIOOOOOUUUUNCaaaaaaeeeeiiiiooooouuuunc'));
$$;
revoke execute on function public.sin_tildes(text) from public, anon;
grant execute on function public.sin_tildes(text) to authenticated;

-- Los próximos badulakes que la persona puede ver (las reglas de acceso de siempre se aplican,
-- porque la función corre con los permisos de quien llama), filtrados por zona si busca algo.
create or replace function public.lista_badulakes(p_buscar text[] default '{}', p_limite integer default 200)
returns table (id uuid, titulo text, fecha_hora timestamptz, zona text, plazas smallint, estado text)
language sql stable security invoker set search_path = '' as $$
  select b.id, b.titulo, b.fecha_hora, b.zona, b.plazas, b.estado
  from public.badulakes b
  where b.fecha_hora > now()
    and (coalesce(cardinality(p_buscar), 0) = 0
         or exists (select 1 from unnest(p_buscar) w
                    where w <> '' and public.sin_tildes(b.titulo || ' ' || b.zona) like '%' || w || '%'))
  order by b.fecha_hora
  limit least(greatest(coalesce(p_limite, 200), 1), 500);
$$;
revoke execute on function public.lista_badulakes(text[], integer) from public, anon;
grant execute on function public.lista_badulakes(text[], integer) to authenticated;

-- Para ordenar por fecha sin recorrer toda la tabla.
create index if not exists badulakes_fecha on public.badulakes (fecha_hora);
