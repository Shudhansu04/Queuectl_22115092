import { getDb } from "./db.js";

export const STATES = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  DEAD: "dead"
};

export async function getCollections() {
  try {
    const db = await getDb(); // Attempt to connect

    // Verify DB
    if (!db) {
      throw new Error("Failed to connect to database");
    }

    const jobs = db.collection("jobs");

    // Verify collection reference
    if (!jobs) {
      throw new Error("Failed to access this particular collection.");
    }

    // Ensure helpful indexes (run once per process)
    await jobs.createIndex({ id: 1 }, { unique: true });
    await jobs.createIndex({ state: 1, next_run_at: 1 });

    return { jobs };

  } catch (err) {
    console.error("ERROR in getCollections():", err.message);
    throw err;
  }
}



