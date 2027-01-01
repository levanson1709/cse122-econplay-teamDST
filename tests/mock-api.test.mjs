import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_URL, mockRequest, parseOptions, getCollectionRecords, getCollectionState,
  loadRemoteCollections, getAvailableRecords, isRemoteFallback, saveHybridRecord, deleteHybridRecord
} from '../js/api.js';
import { exerciseFromRecord } from '../js/exercise.js';

const memoryStorage = new Map();
if (!globalThis.localStorage) {
  globalThis.localStorage = {
    getItem: key => memoryStorage.get(key) ?? null,
    setItem: (key, value) => memoryStorage.set(key, String(value)),
    removeItem: key => memoryStorage.delete(key)
  };
}

test('remote CRUD uses MockAPI and accepts string IDs and options', async () => {
  const rows = { concepts: [], exercises: [] };
  const calls = [];
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, method: options.method });
    const [collection, id] = String(url).slice(BASE_URL.length + 1).split('/');
    const body = options.body ? JSON.parse(options.body) : null;
    let result;
    if (options.method === 'GET') result = id ? rows[collection].find(row => row.id === id) : rows[collection];
    if (options.method === 'POST') { result = { ...body, id: '42' }; rows[collection].push(result); }
    if (options.method === 'PUT') { result = { ...body, id }; rows[collection] = [result]; }
    if (options.method === 'DELETE') { result = rows[collection].find(row => row.id === id); rows[collection] = []; }
    return { ok: true, status: 200, text: async () => JSON.stringify(result) };
  };
  try {
    await loadRemoteCollections(['concepts', 'exercises']);
    assert.equal(getCollectionState('exercises').status, 'ready');
    assert.deepEqual(getCollectionRecords('exercises'), []);
    const created = await mockRequest('POST', 'exercises', null, { question: 'Test', options: ['10', '20'], correctAnswer: '20' });
    assert.equal(created.id, '42');
    assert.equal(created.options, '["10","20"]');
    assert.deepEqual(parseOptions(created.options), ['10', '20']);
    assert.deepEqual(parseOptions(['A', 'B']), ['A', 'B']);
    assert.equal((await mockRequest('GET', 'exercises', '42')).question, 'Test');
    await mockRequest('PUT', 'exercises', '42', { question: 'Updated', options: ['10', '20'] });
    assert.equal(getCollectionRecords('exercises')[0].question, 'Updated');
    await mockRequest('DELETE', 'exercises', '42');
    assert.deepEqual(getCollectionRecords('exercises'), []);
    assert.ok(calls.some(call => call.url === `${BASE_URL}/exercises/42` && call.method === 'PUT'));
    globalThis.fetch = async () => { throw Error('offline'); };
    await loadRemoteCollections(['concepts']);
    assert.equal(getCollectionState('concepts').status, 'error');
  } finally { globalThis.fetch = previousFetch; }
});

test('hybrid fallback uses LocalStorage when MockAPI is offline and parses JSON string options', async () => {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw Error('offline'); };
  try {
    await loadRemoteCollections(['concepts', 'exercises']);
    assert.equal(isRemoteFallback('concepts'), true);
    assert.equal(isRemoteFallback('exercises'), true);
    const saved = await saveHybridRecord('exercises', {
      title: 'Câu hỏi offline',
      question: 'Giá cân bằng của Qd = 100 - 2P và Qs = 20 + 2P?',
      type: 'multiple-choice',
      options: ['10', '20', '30', '40'],
      correctAnswer: '20',
      explanation: 'Qd = Qs => P* = 20.',
      topicId: 1
    }, false);
    assert.equal(saved.source, 'local');
    assert.ok(getAvailableRecords('exercises').some(item => item.id === saved.record.id));
    const parsedFromJsonString = exerciseFromRecord({ ...saved.record, options: '["10","20","30","40"]' });
    assert.equal(parsedFromJsonString.answer, 1);
    const deleted = await deleteHybridRecord('exercises', saved.record.id);
    assert.equal(deleted.source, 'local');
    assert.ok(!getAvailableRecords('exercises').some(item => item.id === saved.record.id));
  } finally { globalThis.fetch = previousFetch; }
});
