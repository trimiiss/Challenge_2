/**
 * Serialises Registry writes.
 *
 * The Getting Started guide states: "Register one TAR at a time: parallel registrations
 * are not supported." Every POST/PUT therefore goes through one FIFO queue. The queue is a
 * promise chain: a task starts only after the previous one has settled (success or failure).
 */
export class SerialQueue {
  private tail: Promise<unknown> = Promise.resolve();
  private pending = 0;

  get size(): number {
    return this.pending;
  }

  run<T>(task: () => Promise<T>): Promise<T> {
    this.pending++;
    const result = this.tail.then(task, task);
    // Keep the chain alive regardless of the task's outcome.
    this.tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result.finally(() => {
      this.pending--;
    });
  }
}

/**
 * Collapses duplicate submissions (double clicks, retried requests) that carry the same
 * idempotency key into one Registry write. Keys are kept for a short window after completion.
 */
export class InFlightDeduper {
  private readonly entries = new Map<string, { promise: Promise<unknown>; expires: number }>();

  constructor(private readonly ttlMs = 10 * 60 * 1000) {}

  run<T>(key: string | undefined, task: () => Promise<T>): Promise<T> {
    this.sweep();
    if (!key) return task();
    const existing = this.entries.get(key);
    if (existing) return existing.promise as Promise<T>;
    const promise = task();
    this.entries.set(key, { promise, expires: Number.POSITIVE_INFINITY });
    promise.then(
      () => this.entries.set(key, { promise, expires: Date.now() + this.ttlMs }),
      // Failed attempts may be retried with the same key.
      () => this.entries.delete(key),
    );
    return promise;
  }

  private sweep() {
    const now = Date.now();
    for (const [k, v] of this.entries) if (v.expires < now) this.entries.delete(k);
  }
}

// One queue per server process. Stored on globalThis so dev hot-reload does not create a second one.
const g = globalThis as unknown as { __reloopWriteQueue?: SerialQueue; __reloopDeduper?: InFlightDeduper };
export const registryWriteQueue: SerialQueue = (g.__reloopWriteQueue ??= new SerialQueue());
export const submissionDeduper: InFlightDeduper = (g.__reloopDeduper ??= new InFlightDeduper());
