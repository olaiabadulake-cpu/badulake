-- Lógica al código (Tarea 19.1, D-063). Se ejecuta DESPUÉS de todo lo demás (juntar-esquema.sh).
-- Las reglas (quién puede apuntarse, cuándo va a la lista de espera, cuándo se puede cancelar…)
-- las decide la app en app/src/lib/reglas.ts, con sus pruebas. Aquí quedan solo:
--   1. Las reglas de SEGURIDAD: quién puede escribir qué (aunque alguien se salte la app y llame
--      a la base de datos directamente, no puede apuntar a otra persona, colarse en un badulake
--      cancelado o pasado, ni cancelar uno que no es suyo).
--   2. El ÚLTIMO CANDADO del cupo: con el badulake bloqueado, nunca entra nadie de más, aunque
--      120 personas pulsen a la vez (docs/carga.md), y la lista de espera respeta el orden.
--   3. Lo que tiene que pasar en la misma operación o a una hora fija, sin que nadie abra la app:
--      la primera de la lista entra al borrarse alguien (cupo.sql, plazas_organizadora.sql), la
--      cancelación automática cada 10 minutos y el borrado de datos caducados.
-- Sustituye a las funciones apuntarme() y cancelar_mi_badulake(), que se borran al final.

-- ¿Puedo apuntarme (o ponerme en la lista) a este badulake? Seguridad, no reglas de negocio:
-- con sesión, sin suspender, publicado, visible, sin empezar y que no sea mío.
create or replace function public.se_puede_apuntar(p_badulake uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null
     and not public.estoy_suspendida()
     and exists (
       select 1 from public.badulakes b
       where b.id = p_badulake and b.estado = 'publicado' and not b.oculto
         and b.fecha_hora > now() and b.organizadora is distinct from auth.uid()
     );
$$;
revoke execute on function public.se_puede_apuntar(uuid) from public, anon;
grant execute on function public.se_puede_apuntar(uuid) to authenticated;

-- 1. Apuntarme: la app inserta mi inscripción. Solo puedo escribir el badulake; la persona es
-- siempre la de la sesión y «desde la lista de espera» solo lo pone la base de datos.
grant insert (badulake_id) on public.inscripciones to authenticated;
drop policy if exists "apuntarme" on public.inscripciones;
create policy "apuntarme" on public.inscripciones
  for insert to authenticated
  with check (persona = (select auth.uid()) and not desde_espera and public.se_puede_apuntar(badulake_id));

-- 2. Ponerme en la lista de espera: igual.
grant insert (badulake_id) on public.espera to authenticated;
drop policy if exists "ponerme_en_espera" on public.espera;
create policy "ponerme_en_espera" on public.espera
  for insert to authenticated
  with check (persona = (select auth.uid()) and public.se_puede_apuntar(badulake_id));

-- 3. El último candado del cupo. Antes de guardar una inscripción, se bloquea el badulake (quien
-- llegue después espera a que acabe esta operación y ya ve la plaza ocupada) y se cuenta.
-- Plazas libres = plazas - 1 (quien organiza) - apuntadas (D-040). Si no hay: «Badulake: lleno».
create or replace function public.candado_cupo() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  total int;
  ocupadas int;
begin
  select plazas into total from public.badulakes where id = new.badulake_id for update;
  -- Quien ya espera no se cuela por delante de la lista: entra cuando le toca (rellenar_desde_espera).
  if not new.desde_espera
     and exists (select 1 from public.espera where badulake_id = new.badulake_id and persona = new.persona) then
    raise exception 'Badulake: en_espera' using errcode = 'P0001';
  end if;
  select count(*) into ocupadas from public.inscripciones where badulake_id = new.badulake_id;
  if ocupadas >= total - 1 then
    raise exception 'Badulake: lleno' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.candado_cupo() from public, anon, authenticated;
drop trigger if exists candado_cupo on public.inscripciones;
create trigger candado_cupo before insert on public.inscripciones
  for each row execute function public.candado_cupo();

-- La lista de espera, solo si de verdad está lleno y si no estoy ya dentro (con el mismo bloqueo).
create or replace function public.candado_espera() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  total int;
  ocupadas int;
begin
  select plazas into total from public.badulakes where id = new.badulake_id for update;
  if exists (select 1 from public.inscripciones where badulake_id = new.badulake_id and persona = new.persona) then
    raise exception 'Badulake: ya_dentro' using errcode = 'P0001';
  end if;
  select count(*) into ocupadas from public.inscripciones where badulake_id = new.badulake_id;
  if ocupadas < total - 1 then
    raise exception 'Badulake: hay_plaza' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.candado_espera() from public, anon, authenticated;
drop trigger if exists candado_espera on public.espera;
create trigger candado_espera before insert on public.espera
  for each row execute function public.candado_espera();

-- 4. Cancelar el mío: la app pone «cancelado». Solo quien organiza, si está publicado y sin empezar.
drop policy if exists "cancelar_mi_badulake" on public.badulakes;
create policy "cancelar_mi_badulake" on public.badulakes
  for update to authenticated
  using ((select auth.uid()) = organizadora and estado = 'publicado' and fecha_hora > now())
  with check ((select auth.uid()) = organizadora and estado = 'cancelado');

-- Al cancelarse (lo haga quien organiza o la tarea automática): solo desde «publicado», con fecha y
-- quién, y la dirección exacta se borra en el acto (ya no sirve para nada, D-024).
create or replace function public.al_cancelar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.estado = 'cancelado' and old.estado is distinct from 'cancelado' then
    if old.estado <> 'publicado' then
      raise exception 'Badulake: solo se cancela un badulake publicado' using errcode = 'check_violation';
    end if;
    new.cancelado_en := coalesce(new.cancelado_en, now());
    new.cancelado_por := coalesce(new.cancelado_por, 'organizadora');
    delete from public.badulakes_direccion where badulake_id = new.id;
  end if;
  return new;
end;
$$;
revoke execute on function public.al_cancelar() from public, anon, authenticated;
drop trigger if exists al_cancelar on public.badulakes;
create trigger al_cancelar before update of estado on public.badulakes
  for each row execute function public.al_cancelar();

-- 5. Las funciones de antes, que decidían dentro de la base de datos, ya no hacen falta.
drop function if exists public.apuntarme(uuid);
drop function if exists public.cancelar_mi_badulake(uuid);
