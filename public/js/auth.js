import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import { doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js';
import { auth, db, isAdmin } from './firebase.js';

const form = document.getElementById('auth-form');
const denied = document.getElementById('denied');
const error = document.getElementById('error');

const messages = {
  'auth/invalid-credential': 'Неверный email или пароль',
  'auth/email-already-in-use': 'Этот email уже зарегистрирован',
  'auth/weak-password': 'Пароль должен быть не короче 6 символов',
  'auth/invalid-email': 'Некорректный email',
  'auth/too-many-requests': 'Слишком много попыток, попробуйте позже',
  'auth/network-request-failed': 'Нет соединения с сервером',
};
const showError = (e) => { error.textContent = messages[e.code] ?? `Ошибка: ${e.message}`; };

async function createProfile(user) {
  const ref = doc(db, 'users', user.uid);
  if (!(await getDoc(ref)).exists()) {
    await setDoc(ref, { email: user.email, role: 'user', createdAt: serverTimestamp() });
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  error.textContent = '';
  const { email, password } = Object.fromEntries(new FormData(form));
  const action = event.submitter?.value === 'register'
    ? createUserWithEmailAndPassword
    : signInWithEmailAndPassword;
  try {
    const { user } = await action(auth, email, password);
    // при входе тоже: если при регистрации запись не создалась, она появится сейчас
    await createProfile(user);
  } catch (e) {
    showError(e);
  }
});

document.getElementById('logout').addEventListener('click', () => signOut(auth).catch(showError));

onAuthStateChanged(auth, async (user) => {
  form.hidden = Boolean(user);
  denied.hidden = true;
  if (!user) return form.reset();
  try {
    if (await isAdmin(user)) location.replace('admin.html');
    else denied.hidden = false;
  } catch (e) {
    denied.hidden = false;
    showError(e);
  }
});
