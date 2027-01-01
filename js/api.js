import { createId, deleteRecord, getData, hasData, saveData, updateRecord } from './storage.js';

export const BASE_URL = 'https://6b338fc9bd82a1468496323e.mockapi.io/api/v1';
const remoteCollections = new Set(['concepts', 'exercises']);
const localCollections = new Set(['users', 'topics', 'graphs', 'simulations', 'examSets', 'submissions', 'lessonProgress']);
const fallbackSeedCollections = new Set(['topics', 'graphs', 'simulations', 'examSets', 'submissions', 'lessonProgress', 'concepts', 'exercises']);
const cache = new Map();
const states = new Map();

export function parseOptions(value) {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== 'string' || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch { return []; }
}

// Seed local collections and offline fallbacks; users are seeded and hashed by auth.js.
export async function initializeMockData() {
  const response = await fetch(new URL('../data/mock-api.json', import.meta.url));
  if (!response.ok) throw new Error('Không tải được dữ liệu mẫu.');
  const collections = await response.json();
  for (const [name, records] of Object.entries(collections)) {
    if (!fallbackSeedCollections.has(name)) continue;
    if (!Array.isArray(records)) throw new Error(`Dữ liệu ${name} phải là một mảng.`);
    if (!hasData(name)) saveData(name, records);
  }
}

export function getCollectionState(collection) {
  return remoteCollections.has(collection) ? (states.get(collection) || { status: 'idle' }) : { status: 'ready' };
}

// Pages that inspect raw API state read the latest remote cache.
export function getCollectionRecords(collection) {
  return remoteCollections.has(collection) ? (cache.get(collection) || []) : getData(collection, []);
}

export function isRemoteFallback(collection) {
  return remoteCollections.has(collection) && getCollectionState(collection).status !== 'ready';
}

// Hybrid reader: returns MockAPI.io records when ready, otherwise LocalStorage fallback.
export function getAvailableRecords(collection) {
  if (remoteCollections.has(collection) && getCollectionState(collection).status === 'ready') {
    return cache.get(collection) || [];
  }
  return getData(collection, []);
}

async function requestRemote(method, collection, id = null, data = null) {
  const url = `${BASE_URL}/${collection}${id == null ? '' : `/${encodeURIComponent(String(id))}`}`;
  const options = { method, headers: { Accept: 'application/json' } };
  if (data != null) {
    const { id: ignoredId, ...body } = data;
    if (collection === 'exercises' && body.options != null) {
      body.options = JSON.stringify(parseOptions(body.options));
    }
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  let response;
  try {
    response = await fetch(url, { ...options, signal: controller.signal });
  } catch {
    throw new Error('Không kết nối được MockAPI.io. Vui lòng thử lại.');
  } finally {
    clearTimeout(timeout);
  }
  if (!response.ok) {
    if (response.status === 404) throw new Error(`Không tìm thấy ${collection} hoặc bản ghi. Kiểm tra resource trên MockAPI.io.`);
    throw new Error(`MockAPI.io trả lỗi ${response.status}.`);
  }
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try { return JSON.parse(text); }
  catch { throw new Error('MockAPI.io trả về dữ liệu không hợp lệ.'); }
}

export async function loadRemoteCollections(names) {
  await Promise.all(names.filter(name => remoteCollections.has(name)).map(async name => {
    states.set(name, { status: 'loading' });
    try { await listRecords(name); }
    catch (error) { states.set(name, { status: 'error', message: error.message }); }
  }));
}

// GET / POST / PUT / DELETE. Local collections retain the existing storage flow.
export async function mockRequest(method, collection, id = null, data = null) {
  if (remoteCollections.has(collection)) {
    if (!['GET', 'POST', 'PUT', 'DELETE'].includes(method)) throw new Error('Phương thức không được hỗ trợ.');
    if ((method === 'PUT' || method === 'DELETE') && id == null) throw new Error('Thiếu ID bản ghi.');
    if ((method === 'POST' || method === 'PUT') && (!data || typeof data !== 'object' || Array.isArray(data))) throw new Error('Dữ liệu không hợp lệ.');
    const result = await requestRemote(method, collection, id, data);
    if (method === 'GET' && id == null) {
      if (!Array.isArray(result)) throw new Error('Danh sách API không hợp lệ.');
      cache.set(collection, result);
      states.set(collection, { status: 'ready' });
    } else if (method !== 'GET' && cache.has(collection)) {
      const records = cache.get(collection);
      if (method === 'POST' && result) cache.set(collection, [...records, result]);
      if (method === 'PUT' && result) cache.set(collection, records.map(item => String(item.id) === String(id) ? result : item));
      if (method === 'DELETE') cache.set(collection, records.filter(item => String(item.id) !== String(id)));
    }
    return result;
  }
  if (!localCollections.has(collection)) throw new Error('Không tìm thấy loại dữ liệu.');
  const records = getData(collection, []);
  const record = records.find(item => String(item.id) === String(id));
  if (method === 'GET' && id == null) return records;
  if (method === 'GET' && record) return record;
  if (method === 'POST' && data) return updateRecord(collection, { ...data, id: data.id ?? createId(records) });
  if (method === 'PUT' && record && data) return updateRecord(collection, { ...record, ...data, id: record.id });
  if (method === 'DELETE' && record) { deleteRecord(collection, record.id); return record; }
  throw new Error('Không tìm thấy bản ghi hoặc dữ liệu không hợp lệ.');
}

// Hybrid writers: use MockAPI.io when online, fall back cleanly to LocalStorage when offline.
export async function saveHybridRecord(collection, record, isEdit = false) {
  if (remoteCollections.has(collection)) {
    if (getCollectionState(collection).status === 'ready') {
      const saved = await (isEdit ? editRecord(collection, record) : createRecord(collection, record));
      return { record: saved, source: 'remote' };
    }
    const localList = getData(collection, []);
    const targetId = isEdit ? record.id : (record.id ?? createId(localList));
    const normalizedId = typeof targetId === 'string' && /^\d+$/.test(targetId) && localList.some(item => item.id === Number(targetId))
      ? Number(targetId) : targetId;
    const saved = updateRecord(collection, { ...record, id: normalizedId });
    return { record: saved, source: 'local' };
  }
  const saved = await (isEdit ? editRecord(collection, record) : createRecord(collection, record));
  return { record: saved, source: 'local' };
}

export async function deleteHybridRecord(collection, id) {
  if (remoteCollections.has(collection)) {
    if (getCollectionState(collection).status === 'ready') {
      await removeRecord(collection, id);
      return { source: 'remote' };
    }
    const list = getData(collection, []);
    saveData(collection, list.filter(item => String(item.id) !== String(id)));
    return { source: 'local' };
  }
  await removeRecord(collection, id);
  return { source: 'local' };
}

export function listRecords(collection) { return mockRequest('GET', collection); }
export function getRecord(collection, id) { return mockRequest('GET', collection, id); }
export function createRecord(collection, record) { return mockRequest('POST', collection, null, record); }
export function editRecord(collection, record) { return mockRequest('PUT', collection, record?.id, record); }
export function removeRecord(collection, id) { return mockRequest('DELETE', collection, id); }
export function getUsers() { return listRecords('users'); }
export function getTopics() { return listRecords('topics'); }
export function getConcepts() { return listRecords('concepts'); }
export function getExercises() { return listRecords('exercises'); }
export function getSimulations() { return listRecords('simulations'); }
export function createExercise(record) { return createRecord('exercises', record); }
export function updateExercise(record) { return editRecord('exercises', record); }
export function deleteExercise(id) { return removeRecord('exercises', id); }
