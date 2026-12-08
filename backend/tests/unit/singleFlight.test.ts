import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearSingleFlight, runSingleFlight, stableHash } from '../../src/lib/singleFlight';

afterEach(() => {
  clearSingleFlight();
});

describe('runSingleFlight', () => {
  it('shares one in-flight promise for identical keys', async () => {
    let resolveTask: ((value: string) => void) | undefined;
    const task = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          resolveTask = resolve;
        })
    );

    const first = runSingleFlight('same-key', task);
    const second = runSingleFlight('same-key', task);
    await Promise.resolve();

    expect(task).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);

    resolveTask?.('result');
    await expect(first).resolves.toBe('result');
  });

  it('allows a new run after the previous one settles', async () => {
    const task = vi.fn(async () => 'result');

    await runSingleFlight('key', task);
    await runSingleFlight('key', task);

    expect(task).toHaveBeenCalledTimes(2);
  });

  it('clears the key when the task rejects', async () => {
    const failing = vi.fn(async () => {
      throw new Error('boom');
    });

    await expect(runSingleFlight('key', failing)).rejects.toThrow('boom');
    await expect(runSingleFlight('key', async () => 'recovered')).resolves.toBe('recovered');
  });
});

describe('stableHash', () => {
  it('produces the same hash for equivalent input', () => {
    expect(stableHash({ a: 1, b: [2, 3] })).toBe(stableHash({ a: 1, b: [2, 3] }));
    expect(stableHash({ a: 1, b: 2 })).toBe(stableHash({ b: 2, a: 1 }));
    expect(stableHash({ a: 1 })).not.toBe(stableHash({ a: 2 }));
  });
});
