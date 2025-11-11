# QueueCTL — Background Job Queue System (Node.js + MongoDB)

QueueCTL is a command-line based background job processing system. It provides the ability to enqueue jobs, execute them using one or more worker processes, retry failed jobs using exponential backoff, and move jobs that permanently fail to a Dead Letter Queue (DLQ). Job data is stored in MongoDB to ensure persistence across restarts.

This project is intentionally built from scratch to demonstrate core backend engineering capabilities such as concurrency control, process coordination, job execution lifecycle management, and fault handling.

---

## Demo Video
(Insert link to your recorded demonstration)
Example:
https://drive.google.com/your-demo-video-link-here

---

## Core Features

- Add jobs to a queue using a CLI interface
- Run one or multiple workers in parallel
- Prevent duplicate processing using job locking
- Automatic retry with exponential backoff on failure
- Dead Letter Queue for jobs exceeding retry limits
- Persistent job state storage in MongoDB
- View job status and system state from CLI
- Adjustable retry and backoff configuration without code changes

---

## Technology Stack

- Node.js (ES Modules)
- MongoDB for persistent storage
- Commander.js for CLI commands
- Child process for multi-worker functionality

---

## Installation and Setup

### 1. Clone the repository
```bash
git clone <your_repository_url>
cd <your_project_folder>
````

### 2. Install dependencies

```bash
npm install
```

### 3. Configure MongoDB connection

Create a `.env` file in the project root:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
DATABASE_NAME=queuectl
```

### 4. Link the CLI globally

```bash
npm link
```

This makes `queuectl` available as a system command.

---

## Usage

### Enqueue a job

```bash
queuectl enqueue '{"id":"job1","command":"echo Hello World"}'
```

### Start workers

Start one worker:

```bash
queuectl worker:start
```

Start multiple workers:

```bash
queuectl worker:start --count 3
```

### Stop all running workers

```bash
queuectl worker:stop
```

### View current system state

```bash
queuectl status
```

### List jobs by state

```bash
queuectl list --state pending
queuectl list --state processing
queuectl list --state completed
queuectl list --state dead
```

### Dead Letter Queue actions

List DLQ jobs:

```bash
queuectl dlq:list
```

Retry a DLQ job:

```bash
queuectl dlq:retry <job-id>
```

### Configuration management

View configuration:

```bash
queuectl config:get
```

Update settings:

```bash
queuectl config:set maxRetries 5
queuectl config:set backoffBase 3
```

---

## Architecture Overview

```
src/
├── cli.js              // CLI command definitions
├── worker-manager.js   // Manages worker start/stop and PID tracking
├── worker.js           // Worker execution loop and state updates
├── scheduler.js        // Safely selects and locks jobs
├── executor.js         // Executes job commands
├── failure.js          // Retry logic and DLQ handling
├── config-store.js     // Configuration persistence
├── db.js               // MongoDB connection handler
└── models.js           // Database models and indexes
```

### Job Lifecycle

```
enqueue -> pending -> processing -> completed
                        | 
                        -> failure -> retry -> ... -> dead (DLQ)
```

### Exponential Backoff

```
next_retry_delay = backoffBase ^ attempts
```

---

## Assumptions and Design Considerations

| Aspect                                         | Reasoning                                       | Trade-off                                                      |
| ---------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------- |
| MongoDB is used instead of Redis               | Ensures persistence without additional services | Slightly reduced queue performance compared to Redis           |
| Workers are spawned via `child_process.fork()` | Simple and effective multiprocessing approach   | Does not distribute across external machines                   |
| PID tracking stored locally in JSON            | Allows controlled worker stop behavior          | Requires local filesystem writes                               |
| Commands accept shell strings directly         | Makes job execution flexible                    | Inputs should be trusted or validated to avoid unsafe commands |

---

## Testing Instructions

| Test                     | Steps                                            | Expected Result                                  |
| ------------------------ | ------------------------------------------------ | ------------------------------------------------ |
| Successful Job Execution | Enqueue a job with a valid `echo` command        | Job transitions to `completed`                   |
| Retry and Backoff        | Enqueue a job that always fails (e.g., `exit 1`) | Job retries until limit, enters `dead` state     |
| Multi-worker Behavior    | Start workers using `--count`                    | Different jobs execute in parallel               |
| DLQ Retry                | Retry a dead job                                 | Job re-enters queue in `pending` state           |
| Configuration Update     | Change `maxRetries` or `backoffBase`             | Retry behavior updates without restarting system |

---

## Project Requirements Checklist

| Requirement                              | Status   |
| ---------------------------------------- | -------- |
| Working CLI application                  | Achieved |
| Persistent job storage                   | Achieved |
| Multiple worker support                  | Achieved |
| Retry mechanism with exponential backoff | Achieved |
| Dead Letter Queue                        | Achieved |
| Configuration management                 | Achieved |
| Clean CLI interface                      | Achieved |
| Comprehensive README.md                  | Achieved |
| Clear separation of project modules      | Achieved |
| Test validation steps included           | Achieved |

---

## Conclusion

QueueCTL demonstrates key backend design competencies including job scheduling, concurrency control, failure handling, resilience, and CLI tool development. The project is modular, maintainable, and can be extended with additional features such as a web dashboard or job prioritization.


