import cron from 'node-cron';
import { fetchAllFeeds } from './feedService.js';

let task = null;

export function startScheduler() {
  // Run every 2 hours
  task = cron.schedule('0 */2 * * *', async () => {
    console.log(`[scheduler] Feed fetch started at ${new Date().toISOString()}`);
    try {
      const summary = await fetchAllFeeds();
      console.log(`[scheduler] Feed fetch complete:`, summary);
    } catch (err) {
      console.error('[scheduler] Feed fetch error:', err.message);
    }
  });

  console.log('[scheduler] Initialized — feeds will refresh every 2 hours');
}

export function stopScheduler() {
  if (task) {
    task.stop();
    console.log('[scheduler] Stopped');
  }
}
