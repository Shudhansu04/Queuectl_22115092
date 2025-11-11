import { STATES, getCollections } from "./models.js";
import { getConfig } from "./config-manage.js";

export async function handleFailure(job, workerId) {
  const { jobs } = await getCollections();
  const config = getConfig();

  const maxRetries = config.maxRetries;
  const base = config.backoffBase;

  const attempts = job.attempts + 1;

  if (attempts > maxRetries) {
    await jobs.updateOne(
      { id: job.id },
      {
        $set: {
          state: STATES.DEAD,
          locked_by: null,
          updated_at: new Date()
        }
      }
    );
    console.log(`Job moved to DLQ: ${job.id}`);
    return;
  }

  // Exponential backoff
  const delaySeconds = base ** attempts;
  const nextRun = new Date(Date.now() + delaySeconds * 1000);

  await jobs.updateOne(
    { id: job.id },
    {
      $set: {
        state: STATES.PENDING,
        attempts,
        locked_by: null,
        next_run_at: nextRun,
        updated_at: new Date()
      }
    }
  );

  console.log(`Retry scheduled for ${job.id} in ${delaySeconds}s`);
}
