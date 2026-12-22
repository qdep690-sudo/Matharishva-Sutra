import { app } from './app.js';
import { env } from './config/env.js';
import { startReminderScheduler } from './services/scheduler.js';

app.listen(env.port, () => {
  console.log(`${env.brand.name} API server running on http://localhost:${env.port}`);
  startReminderScheduler();
});
