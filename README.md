<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="200" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://coveralls.io/github/nestjs/nest?branch=master" target="_blank"><img src="https://coveralls.io/repos/github/nestjs/nest/badge.svg?branch=master#9" alt="Coverage" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Installation

```bash
$ pnpm install
```

## Running the app

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Typeorm Migration

```bash
# Create database
$ CREATE SCHEMA `cgsa-applet` DEFAULT CHARACTER SET utf8 COLLATE utf8_bin ;

# Create migration when changing entities
$ npm run typeorm migration:generate src/migrations/<migrationName>

# Run Migration
$ npm run typeorm migration:run
```

## Env Template

```
HOST=http://localhost:3000
FRONTEND_HOST=http://localhost:5173
DATABASE_USER=<YOUR_USERNAME>
DATABASE_PASSWORD=<YOUR_PASSWORD>
DATABASE_HOST=xiaomensao.database.windows.net
DATABASE_NAME=call-mentor-innertest
DATABASE_PORT=1433
JWT_SECRET=<CAN_BE_ANYTHING_YOU_LIKE>
EMAIL_HOST=smtp.gmail.com
EMAIL=<YOUR_GMAIL>
EMAIL_PASSWORD=<APP_PASSWORD>
GOOGLE_DRIVE_PARENT_FOLDER_ID=<YOUR_GOOGLE_DRIVE_FOLDER_ID>
GOOGLE_CLIENT_EMAIL=<YOUR_GOOGLE_CLIENT_EMAIL>
GOOGLE_PRIVATE_KEY=<YOUR_GOOGLE_PRIVATE_KEY>
ZOOM_SS_ACCOUNT_ID=<YOUR_ZOOM_SS_ACCOUNT_ID>
ZOOM_SS_CLIENT_ID=<YOUR_ZOOM_SS_CLIENT_ID>
ZOOM_SS_CLIENT_SECRET=<YOUR_ZOOM_SS_CLIENT_SECRET>
ZOOM_CL_CLIENT_ID=<YOUR_ZOOM_CL_CLIENT_ID>
ZOOM_CL_CLIENT_SECRET=<YOUR_ZOOM_CL_CLIENT_SECRET>
AZURE_STORAGE_ACCOUNT=callmentor
AZURE_STORAGE_SAS_KEY=<AZURE_STORAGE_SAS_KEY>
AZURE_STORAGE_CONTAINER_NAME=callmentor
STRIPE_SECRET=<YOUR_STRIPE_SECRET>
```

### How to get gmail app password

[click here](https://support.google.com/mail/answer/185833?hl=en)

### How to set up Google Drive

[click here](https://www.labnol.org/google-api-service-account-220404)

copy values from the key file to GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY

### How to set up ZOOM

[Meeting SDK for frontend](https://developers.zoom.us/docs/meeting-sdk/developer-accounts/)

[Server-to-server APP](https://developers.zoom.us/docs/internal-apps/)

### How to set up stripe

[Click Here] (https://docs.stripe.com/checkout/embedded/quickstart?client=react)

## Test

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://kamilmysliwiec.com)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](LICENSE).
