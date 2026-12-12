# Visits back-office

React JS back-office listing

## About

This is a personal back-office project that lists visitors in a second-life place. It uses a LSL (Linden Scripting Language) script for the Second Life part to record visits and users in a database hosted by Xano (no-code API system), it records their arrival time, their name and departure time.

This project is hosted in this directory via Github Pages
[realjck.github.io/visits-back-office/](https://realjck.github.io/visits-back-office/)

## Access and deployment

The page is password protected. At build time, the API base URL is encrypted
with the password (PBKDF2 + AES-GCM); the bundle only holds the ciphertext,
which the browser decrypts once the right password is entered.

Deployment runs on every push to `master` (`.github/workflows/deploy.yml`) and
needs two repository secrets:

* `API_BASE_URL`: Xano base URL, e.g. `https://xxxx.xano.io/api:XXXXXXXX`
* `DASHBOARD_PASSWORD`: password asked by the page (use a long one)

Local development:

```sh
API_BASE_URL=... DASHBOARD_PASSWORD=... npm run encrypt-api-url  # writes .env.local
npm start
```

### Languages
* JSX / LSL