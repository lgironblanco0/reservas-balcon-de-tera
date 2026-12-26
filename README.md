# Reservas de El Balcón de Tera

Sistema de reservas de una casa rural con 5 habitaciones. El cliente reserva en la web y el hotel gestiona las habitaciones en un panel.

- Qué hace y con qué reglas: [docs/especificacion.md](docs/especificacion.md)
- Cómo trabaja la IA en este proyecto: [CLAUDE.md](CLAUDE.md)

## Probarlo

Hace falta Node.js 22 o posterior y PostgreSQL. Con Docker, este comando arranca uno para las pruebas:

```
docker run --name reservas-pruebas -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:17
```

Las pruebas crean una base de datos temporal y la borran al terminar. Si tu PostgreSQL está en otra dirección, indícala en la variable `BD_PRUEBAS_URL`.

Después:

```
npm ci
npm run comprobar
```

`comprobar` revisa los tipos de TypeScript y ejecuta todas las pruebas.
