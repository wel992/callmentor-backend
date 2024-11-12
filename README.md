# Callmentor Backend

### How to Launch the Dev Server
1. npm install --legacy-peer-deps
2. setup .env
3. npm run start:dev


### When db changes
1. npm run typeorm migration:generate src/migrations/[migration name]
2. npm run typeorm migration:run
