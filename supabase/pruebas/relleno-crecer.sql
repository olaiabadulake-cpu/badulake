-- Relleno para la prueba de crecimiento (Tarea 16.2, D-070, docs/carga.md §3.c). SOLO en la copia de pruebas.
-- Antes: `node scripts/carga-crecer.mjs crear` (desde app/) y poner aquí el correo que diga.
-- Después: `node scripts/carga-crecer.mjs borrar` borra la cuenta y estos 3.000 badulakes.
do $$ begin
  if not exists (select 1 from public.es_copia_de_pruebas) then raise exception 'No es la copia'; end if;
end $$;
with u as (select id from auth.users where email = 'auto-crecer-XXXXXXXX@pruebas.badulake.app'),
prov(n, nombre) as (values (0,'Bizkaia'),(1,'Gipuzkoa'),(2,'Araba'),(3,'Barcelona'),(4,'Madrid'),(5,'Valencia'),(6,'Sevilla'),(7,'Navarra'),(8,'A Coruña'),(9,'Asturias'))
insert into public.badulakes (organizadora, titulo, descripcion, fecha_hora, zona, plazas, estado)
select u.id, 'Badulake de Barrio ' || g || ', Ciudad ' || (g % 50) || ', ' || p.nombre,
       'Badulake inventado de la prueba de crecimiento. Se borra al acabar.',
       now() + interval '3 days' + make_interval(mins => g * 20), 'Barrio ' || g, 10, 'publicado'
from generate_series(1, 3000) g cross join u join prov p on p.n = g % 10;
