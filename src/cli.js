#!/usr/bin/env node
import { Command } from "commander";
import dotenv from "dotenv";
dotenv.config();
import { getCollections, STATES } from "./models.js";
import { startWorkers, stopWorkers } from "./worker-manager.js";
import { getConfig, setConfig } from "./config-manage.js";
import fs from "fs";

const program = new Command();
program.name("queuectl").version("1.0.0");

program
  .command("enqueue <jobJson>")
  .action(async (jobJson) => {
    const { jobs } = await getCollections();
    const job = JSON.parse(jobJson);
    const now = new Date();
    await jobs.insertOne({ ...job, state: STATES.PENDING, attempts: 0, next_run_at: now, created_at: now, updated_at: now });
    console.log(`Enqueued: ${job.id}`);
  });

program
  .command("dlq:list")
  .action(async () => {
    const { jobs } = await getCollections();
    console.table(await jobs.find({ state: STATES.DEAD }).toArray());
  });

program
  .command("dlq:retry <jobId>")
  .action(async (jobId) => {
    const { jobs } = await getCollections();
    await jobs.updateOne({ id: jobId, state: STATES.DEAD }, { $set: { state: STATES.PENDING, next_run_at: new Date() } });
    console.log(`Retried: ${jobId}`);
  });

program
  .command("worker:start")
  .option("--count <number>", "number of workers to start", "1")
  .action((opts) => {
    const count = parseInt(opts.count, 10);
    startWorkers(count);
  });

program
  .command("worker:stop")
  .action(() => {
    stopWorkers();
  });

program
  .command("status")
  .description("Show system status: jobs + workers")
  .action(async () => {
    const { jobs } = await getCollections();

    const counts = {};
    for (const state of Object.values(STATES)) {
      counts[state] = await jobs.countDocuments({ state });
    }

    let workerPids = [];
    try {
      workerPids = JSON.parse(fs.readFileSync("worker-pids.json", "utf8"));
    } catch {}

    console.log("\nJob Status Summary:");
    console.table(counts);

    console.log(`Active Workers: ${workerPids.length}`);
    if (workerPids.length > 0) console.log(workerPids.join(", "));
    console.log("");
  });

program
  .command("list")
  .description("List jobs by state")
  .option("--state <state>", "Job state to filter")
  .action(async (opts) => {
    const { jobs } = await getCollections();

    const filter = opts.state ? { state: opts.state } : {};
    const results = await jobs.find(filter).toArray();

    if (results.length === 0) {
      console.log("No jobs found.");
      return;
    }

    console.table(results.map(j => ({
      id: j.id,
      state: j.state,
      attempts: j.attempts,
      next_run_at: j.next_run_at,
      locked_by: j.locked_by
    })));
  });

program
  .command("config:set")
  .description("Set config value")
  .argument("<key>", "config key")
  .argument("<value>", "config value")
  .action((key, value) => {
    if (!["maxRetries", "backoffBase"].includes(key)) {
      console.log("Allowed keys: maxRetries, backoffBase");
      return;
    }

    setConfig(key, Number(value));
    console.log(`✅ Updated ${key} = ${value}`);
  });

program
  .command("config:get")
  .description("Show current configuration")
  .action(() => {
    console.table(getConfig());
  });


program.parse(process.argv);
