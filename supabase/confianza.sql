-- Confianza al apuntarse (Tarea 6.5, D-058). Ejecutado en la copia y en la real el 12/12/2026.
-- Antes de ir, la ficha enseña cuántas personas van (eso ya lo daba plazas_ocupadas) y si quien
-- organiza ya ha ido a otro badulake o tiene permiso del equipo. Solo eso: ni cuántos, ni cuáles,
-- ni quién es (D-024). No es un número porque las inscripciones se borran a los 30 días (D-038):
-- se mira el registro permanente permiso_organizar y, para lo reciente, lo mismo que persona_ha_ido.
-- Solo con sesión y solo de badulakes publicados que no estén ocultos (los que cualquiera con cuenta ya ve).
drop function if exists public.experiencia_organizadora(uuid);
create function public.experiencia_organizadora(p_badulake uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from public.permiso_organizar o
                  where o.persona = b.organizadora and o.origen = 'asistencia')
      or exists (select 1 from public.inscripciones i
                   join public.badulakes x on x.id = i.badulake_id
                  where i.persona = b.organizadora and x.estado = 'publicado' and not x.oculto
                    and x.fecha_hora < now()
                    and not exists (select 1 from public.dia_personas d
                                    where d.badulake_id = x.id and d.persona = b.organizadora
                                      and not d.presente))
      or exists (select 1 from public.badulakes x
                  where x.organizadora = b.organizadora and x.id <> b.id and x.estado = 'publicado'
                    and not x.oculto and x.fecha_hora < now())
    then 'ha_ido' else 'equipo' end
  from public.badulakes b
  where b.id = p_badulake and b.estado = 'publicado' and not b.oculto
    and b.organizadora is not null and auth.uid() is not null;
$$;
revoke execute on function public.experiencia_organizadora(uuid) from public, anon;
grant execute on function public.experiencia_organizadora(uuid) to authenticated;
