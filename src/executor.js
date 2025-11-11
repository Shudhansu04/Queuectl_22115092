import { exec } from "child_process";
import { promisify } from "util";
const execp = promisify(exec);

export async function executeJob(job) {
  try {
    const { stdout, stderr } = await execp(job.command, { timeout: 60000 });
    return { success: true, stdout, stderr, exitCode: 0 };
  } catch (error) {
    return {
      success: false,
      stdout: error.stdout ?? "",
      stderr: error.stderr ?? error.message,
      exitCode: error.code ?? -1
    };
  }
}
