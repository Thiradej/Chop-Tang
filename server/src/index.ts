// Must stay first: db.ts reads DATABASE_URL as soon as app.ts is imported
import 'dotenv/config';
import { app } from './app.js';
import { assertAuthConfig } from './auth.js';

assertAuthConfig();

const port = Number(process.env.PORT ?? 3001);

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
