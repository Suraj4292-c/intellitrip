# database/

This folder is intentionally lightweight — IntelliTrip's schema and migrations are fully owned
by Prisma (`backend/prisma/schema.prisma` + `backend/prisma/migrations/`), which is the source of
truth for table structure.

- `init/` — mounted into the PostgreSQL container by `docker-compose.yml`
  (`docker-entrypoint-initdb.d`). Any `.sql`/`.sh` script placed here runs once, automatically,
  the very first time the `intellitrip-postgres` container's data volume is created (e.g. to
  create extensions like `pgcrypto` if you need one beyond what Prisma manages). It's empty by
  default because Prisma's `migrate dev`/`migrate deploy` handles all table creation — see the
  root `README.md` → "Database Migration" section for the actual setup commands.

Do not hand-edit table structure directly in Postgres outside of Prisma migrations, or
`prisma migrate dev` will detect drift the next time it runs.
