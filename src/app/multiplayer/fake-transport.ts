import { Message, RealtimeTransport } from './protocol';

/** In-memory transport for unit tests: records what is sent and lets tests deliver messages. */
export class FakeTransport implements RealtimeTransport {
  readonly name = 'test';
  readonly sent: Message[] = [];
  closed = false;
  private callback?: (message: Message) => void;

  send(message: Message): void {
    this.sent.push(structuredClone(message));
  }

  listen(callback: (message: Message) => void): void {
    this.callback = callback;
  }

  close(): void {
    this.closed = true;
  }

  /** Simulates a message coming from another player. */
  deliver(message: Message): void {
    this.callback?.(message);
  }
}
