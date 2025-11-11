import { fork } from "child_process";
import fs from "fs";

const PID_FILE = "worker-pids.json";

function savePids(pids) {
  fs.writeFileSync(PID_FILE, JSON.stringify(pids, null, 2));
}

function loadPids() {
  try {
    return JSON.parse(fs.readFileSync(PID_FILE, "utf8"));
  } catch {
    return [];
  }
}

export function startWorkers(count = 1) {
  const pids = loadPids();

  for (let i = 0; i < count; i++) {
    const child = fork("./src/worker.js"); // Worker runs independently
    pids.push(child.pid);
    console.log(`Started worker PID=${child.pid}`);
  }

  savePids(pids);
}

export function stopWorkers() {
  const pids = loadPids();
  if (pids.length === 0) {
    console.log("No workers currently running.");
    return;
  }

  for (const pid of pids) {
    try {
      process.kill(pid, "SIGTERM");
      console.log(`Stopped worker PID=${pid}`);
    } catch {
      console.log(`Could not stop PID=${pid} (already dead)`);
    }
  }

  savePids([]); // Clear file
}
