# DBA: ui-package

Not applicable. The package is stateless UI: no database, storage or network. The only state is
in memory (the toast queue, open/closed overlays), gone on reload. Nothing is persisted, so there is
no schema, migration or index to own.
