import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import { getFirestore, doc, getDoc } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js';
import config from './firebase-config.js';

const app = initializeApp(config);
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function isAdmin(user) {
  const snap = await getDoc(doc(db, 'users', user.uid));
  return snap.data()?.role === 'admin';
}
