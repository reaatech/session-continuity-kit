import type { Session } from '@reaatech/session-continuity';
import { describe, expect, it, vi } from 'vitest';
import { FirestoreAdapter } from '../src/FirestoreAdapter.js';

function createFailingFirestore() {
  const error = new Error('Firestore down');
  return {
    collection: vi.fn(() => {
      throw error;
    }),
    batch: vi.fn(() => {
      throw error;
    }),
    constructor: class MockFirestore {
      static Timestamp = { fromDate: (date: Date) => date };
    },
  };
}

function createSessionData(): Omit<Session, 'id' | 'createdAt' | 'lastActivityAt'> {
  return { status: 'active', metadata: {}, participants: [], schemaVersion: 1 };
}

describe('FirestoreAdapter error handling', () => {
  function createAdapter() {
    return new FirestoreAdapter({
      firestore: createFailingFirestore() as unknown as import('@google-cloud/firestore').Firestore,
    });
  }

  it('throws on createSession', async () => {
    await expect(createAdapter().createSession(createSessionData())).rejects.toThrow(
      'Failed to create session',
    );
  });

  it('throws on getSession', async () => {
    await expect(createAdapter().getSession('123')).rejects.toThrow('Failed to get session');
  });

  it('throws on updateSession', async () => {
    await expect(createAdapter().updateSession('123', { status: 'completed' })).rejects.toThrow(
      'Failed to update session',
    );
  });

  it('throws on deleteSession', async () => {
    await expect(createAdapter().deleteSession('123')).rejects.toThrow('Failed to delete session');
  });

  it('throws on listSessions', async () => {
    await expect(createAdapter().listSessions()).rejects.toThrow('Failed to list sessions');
  });

  it('throws on addMessage', async () => {
    await expect(
      createAdapter().addMessage('123', { role: 'user', content: 'hi' }),
    ).rejects.toThrow('Failed to add message');
  });

  it('throws on getMessages', async () => {
    await expect(createAdapter().getMessages('123')).rejects.toThrow('Failed to get messages');
  });

  it('throws on updateMessage', async () => {
    await expect(createAdapter().updateMessage('123', 'msg-1', { content: 'x' })).rejects.toThrow(
      'Failed to update message',
    );
  });

  it('throws on deleteMessage', async () => {
    await expect(createAdapter().deleteMessage('123', 'msg-1')).rejects.toThrow(
      'Failed to delete message',
    );
  });

  it('throws on deleteAllMessages', async () => {
    await expect(createAdapter().deleteAllMessages('123')).rejects.toThrow(
      'Failed to delete all messages',
    );
  });

  it('throws on getExpiredSessions', async () => {
    await expect(createAdapter().getExpiredSessions(new Date())).rejects.toThrow(
      'Failed to get expired sessions',
    );
  });

  it('returns unhealthy on health check', async () => {
    const health = await createAdapter().health();
    expect(health.status).toBe('unhealthy');
  });
});
