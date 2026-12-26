-- Habitaciones y reservas. Reglas en docs/especificacion.md.

-- Permite combinar "misma habitación" y "fechas que se pisan" en una sola restricción (R1).
create extension if not exists btree_gist;

create table habitacion (
  numero    integer primary key,
  tipo      text    not null check (tipo in ('matrimonio', 'dos_camas')),
  capacidad integer not null default 2 check (capacidad > 0), -- R11, provisional
  activa    boolean not null default true
);

insert into habitacion (numero, tipo) values
  (1, 'matrimonio'),
  (2, 'matrimonio'),
  (3, 'matrimonio'),
  (4, 'dos_camas'),
  (5, 'matrimonio');

create table reserva (
  id         uuid        primary key default gen_random_uuid(),
  habitacion integer     not null references habitacion (numero),
  entrada    date        not null,
  salida     date        not null,
  personas   integer     not null check (personas > 0),
  origen     text        not null check (origen in ('web', 'telefono', 'booking')), -- R8
  estado     text        not null default 'confirmada' check (estado in ('confirmada', 'cancelada')),
  nombre     text        not null check (nombre <> ''),
  telefono   text,
  correo     text,
  creada_en  timestamptz not null default now(),

  constraint salida_posterior_a_entrada check (salida > entrada),

  -- R1: la misma habitación no puede tener dos reservas confirmadas en fechas que se pisan.
  -- R2: '[)' incluye la entrada y deja fuera la salida.
  -- R7: las canceladas no cuentan.
  constraint sin_duplicados exclude using gist (
    habitacion with =,
    daterange(entrada, salida, '[)') with &&
  ) where (estado = 'confirmada')
);

-- Supabase publica estas tablas en internet. Sin permisos definidos, nadie entra por ahí.
alter table habitacion enable row level security;
alter table reserva enable row level security;

-- Busca una habitación libre del tipo pedido y la reserva (R3, R4, R6, R11).
-- No devuelve ninguna fila si no hay sitio.
create function crear_reserva(
  p_tipo     text,
  p_entrada  date,
  p_salida   date,
  p_personas integer,
  p_origen   text,
  p_nombre   text,
  p_telefono text default null,
  p_correo   text default null
) returns setof reserva
language plpgsql
set search_path = public
as $$
declare
  v_habitacion integer;
begin
  -- Las peticiones del mismo tipo pasan de una en una. Así, la segunda ya ve lo que guardó la primera.
  perform 1 from habitacion where tipo = p_tipo order by numero for update;

  select h.numero into v_habitacion
  from habitacion h
  where h.tipo = p_tipo
    and h.activa
    and h.capacidad >= p_personas
    and not exists (
      select 1 from reserva r
      where r.habitacion = h.numero
        and r.estado = 'confirmada'
        and r.entrada < p_salida
        and r.salida > p_entrada
    )
  order by h.numero
  limit 1;

  if v_habitacion is null then
    return;
  end if;

  return query
    insert into reserva (habitacion, entrada, salida, personas, origen, nombre, telefono, correo)
    values (v_habitacion, p_entrada, p_salida, p_personas, p_origen, p_nombre, p_telefono, p_correo)
    returning *;
end;
$$;

revoke execute on function crear_reserva from public;
