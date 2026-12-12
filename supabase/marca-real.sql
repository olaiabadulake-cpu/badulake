-- Marca «esto es la base de datos REAL» (Tarea 8.5, D-059). Ejecutado SOLO en la real el 12/12/2026.
-- Los scripts de supabase/pruebas/ (que borran todas las cuentas) se niegan a correr si existe.
-- Nunca ejecutar en la copia de pruebas.
create table if not exists public.es_produccion (una_fila boolean primary key default true check (una_fila));
insert into public.es_produccion default values on conflict do nothing;
alter table public.es_produccion enable row level security;
revoke all on public.es_produccion from anon, authenticated;
