import { vi } from "vitest";

export interface MockMessage {
  id: string;
  timestamp: Date;
  body: unknown;
  attempts: number;
  ack: ReturnType<typeof vi.fn>;
  retry: ReturnType<typeof vi.fn>;
}

export interface MockBatch {
  queue: string;
  messages: MockMessage[];
  ackAll: ReturnType<typeof vi.fn>;
  retryAll: ReturnType<typeof vi.fn>;
}

export function makeBatch(bodies: unknown[]): MockBatch {
  return {
    queue: "pdf-parse-queue",
    messages: bodies.map((body, i) => ({
      id: `test-msg-${i}`,
      timestamp: new Date(),
      body,
      attempts: 1,
      ack: vi.fn(),
      retry: vi.fn(),
    })),
    ackAll: vi.fn(),
    retryAll: vi.fn(),
  };
}
