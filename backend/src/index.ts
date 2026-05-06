import app from './app';
import { ensureMonetizationSchema } from './utils/ensureMonetizationSchema';

const PORT = process.env.PORT || 5000;

async function start(): Promise<void> {
  await ensureMonetizationSchema();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start().catch((err: Error) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
