import { createId, deleteRecord, getData, updateRecord } from './storage.js';

// Mock API boundary: callers can later switch to fetch() without rewriting UI modules.
function delay(value) {
  return new Promise(resolve => window.setTimeout(() => resolve(value), 80));
}

export async function listRecords(collection) {
  return delay(getData(collection, []));
}

export async function createRecord(collection, record) {
  const records = getData(collection, []);
  return delay(updateRecord(collection, { ...record, id: record.id ?? createId(records) }));
}

export async function editRecord(collection, record) {
  if (record.id == null) throw new Error('A record ID is required for updates.');
  return delay(updateRecord(collection, record));
}

export async function removeRecord(collection, id) {
  return delay(deleteRecord(collection, id));
}

export async function getUsers() { return listRecords('users'); }
export async function getTopics() { return listRecords('topics'); }
export async function getConcepts() { return listRecords('concepts'); }
export async function getExercises() { return listRecords('exercises'); }
export async function getSimulations() { return listRecords('simulations'); }
export async function createExercise(record) { return createRecord('exercises', record); }
export async function updateExercise(record) { return editRecord('exercises', record); }
export async function deleteExercise(id) { return removeRecord('exercises', id); }
