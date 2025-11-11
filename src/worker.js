import { getCollections, STATES } from "./models.js";
import { claimNextJob } from "./scheduler.js";
import { executeJob } from "./executor.js";
import { handleFailure } from "./failure.js";

export async function startWorker() {
  const workerId = `worker-${process.pid}`;
  console.log(`Worker started: ${workerId}`);

  const { jobs } = await getCollections();

  while (true) {
    const job = await claimNextJob(workerId);
    if (!job) {
      await new Promise(r => setTimeout(r, 500));
      continue;
    }

    console.log(`Running: ${job.id}`);

    const result = await executeJob(job);

    if (result.success) {
      await jobs.updateOne(
        { id: job.id, locked_by: workerId },
        { $set: { state: STATES.COMPLETED, locked_by: null, updated_at: new Date() } }
      );
      console.log(`Done: ${job.id}`);
    } else {
      await handleFailure(job, workerId);
    }
  }
}

process.on("SIGTERM", () => {
  console.log(`👋 Worker ${process.pid} stopping gracefully...`);
  process.exit(0);
});

startWorker();
