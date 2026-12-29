import 'dotenv/config';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 8787;
const app = createApp();

app.listen(PORT, () => {
  console.log(`BriefReady API listening on http://localhost:${PORT}`);
});
