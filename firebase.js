// Firebase bootstrap + small data-access layer (modular v10)

import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  browserLocalPersistence
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

let _app = null;
let _auth = null;
let _db = null;
let _initError = null;

function getFirebaseConfig() {
  return window.FIREBASE_CONFIG || null;
}

export function getFirebaseInitError() {
  return _initError;
}

export function initFirebase() {
  if (_app && _auth && _db) return { app: _app, auth: _auth, db: _db };

  const config = getFirebaseConfig();
  if (!config) {
    _initError = new Error('Missing Firebase config');
    return null;
  }

  try {
    _app = getApps().length ? getApps()[0] : initializeApp(config);
    _auth = getAuth(_app);
    _db = getFirestore(_app);
    setPersistence(_auth, browserLocalPersistence).catch(() => {});
    _initError = null;
    return { app: _app, auth: _auth, db: _db };
  } catch (e) {
    _initError = e;
    return null;
  }
}

export function onAuth(callback) {
  const ctx = initFirebase();
  if (!ctx) return () => {};
  return onAuthStateChanged(ctx.auth, callback);
}

export async function firebaseLogout() {
  const ctx = initFirebase();
  if (!ctx) throw new Error('Firebase not initialized');
  await signOut(ctx.auth);
}

export async function firebaseLoginEmail(email, password) {
  const ctx = initFirebase();
  if (!ctx) throw new Error('Firebase not initialized');
  const cred = await signInWithEmailAndPassword(ctx.auth, email, password);
  return cred.user;
}

export async function firebaseRegisterEmail(email, password) {
  const ctx = initFirebase();
  if (!ctx) throw new Error('Firebase not initialized');
  const cred = await createUserWithEmailAndPassword(ctx.auth, email, password);
  return cred.user;
}

export async function getUserProfile(uid) {
  const ctx = initFirebase();
  if (!ctx) throw new Error('Firebase not initialized');
  const ref = doc(ctx.db, 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function ensureUserProfile(uid, data) {
  const ctx = initFirebase();
  if (!ctx) throw new Error('Firebase not initialized');
  const ref = doc(ctx.db, 'users', uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { created: true };
  }

  await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp()
  });

  return { created: false };
}
