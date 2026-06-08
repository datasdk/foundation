# DATAS CMS Angular Admin

Angular 22 adminsystem for DATAS CMS. Projektet ligger isoleret i `admin_angular` og kommunikerer med Laravel API'et via Angular `HttpClient`.

## Kørsel

```bash
npm install
npm start
```

Angular 22 kræver Node `^24.15.0` ifølge Angulars kompatibilitetstabel. Den lokale maskine kørte `v24.14.1` under opsætningen, så opdater Node en patch-version hvis CLI/build afviser miljøet.

## Moduler

`modules.json` ligger i Angular-roden. Sæt et modul til `false` for at skjule modulets menupunkter i sidebaren.

## API

Standard API-base er `/api` i `src/environments/environment.ts`. CRUD-siderne understøtter:

- `GET`
- `POST`
- `PATCH`
- `SEARCH` via Orion `/search`
- `DELETE`
- `FORCE DELETE` via `DELETE ?force=true`
