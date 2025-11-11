import { getCollections, STATES } from "./models.js";

export async function claimNextJob(workerId) {
  const { jobs } = await getCollections();

  
  const now = new Date();

  const result = await jobs.findOneAndUpdate(
    {
      state: STATES.PENDING
    },
    {
      $set: {
        state: STATES.PROCESSING,
        locked_by: workerId,
        updated_at: now
      }
    },
    {
      returnDocument: "after",
      sort: { next_run_at: 1, created_at: 1 } // ← IMPORTANT
    }
  );
  
  return result;

}

