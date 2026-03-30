import { db } from '../config/firebase.js';

export const collection = (name) => {
  if (!db) throw new Error('Firebase is not initialized. Check FIREBASE_SERVICE_ACCOUNT_BASE64');
  return db.collection(name);
};

export const getById = async (name, id) => {
  const doc = await collection(name).doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};

export const createDoc = async (name, id, data) => {
  await collection(name).doc(id).set(data);
  return { id, ...data };
};

export const updateDoc = async (name, id, data) => {
  await collection(name).doc(id).update(data);
  return getById(name, id);
};

export const deleteDoc = async (name, id) => collection(name).doc(id).delete();

export const listDocs = async (name) => {
  const snapshot = await collection(name).get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};
