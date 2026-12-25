import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import {
  collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy,
} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js';
import { auth, db, isAdmin } from './firebase.js';

const $ = (id) => document.getElementById(id);
const form = $('course-form');
const coursesRef = collection(db, 'courses');

let courses = [];
let editId = null;
let unsubscribe = null;

const showError = (e) => { $('error').textContent = `Ошибка: ${e.message}`; };

function setEditing(course) {
  editId = course?.id ?? null;
  form.reset();
  if (course) {
    for (const key of ['language', 'level', 'lessons', 'price']) form.elements[key].value = course[key];
    form.elements.language.focus();
  }
  $('form-title').textContent = course ? 'Изменение курса' : 'Добавление курса';
  $('submit').textContent = course ? 'Сохранить' : 'Добавить';
  $('cancel').hidden = !course;
}

function button(text, color, onClick) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `btn text-sm ${color}`;
  el.textContent = text;
  el.addEventListener('click', onClick);
  return el;
}

function render() {
  const needle = $('search').value.trim().toLowerCase();
  const found = courses.filter((c) => c.language.toLowerCase().includes(needle));

  $('rows').replaceChildren(...found.map((course) => {
    const row = document.createElement('tr');
    row.className = 'border-b border-slate-200';
    for (const key of ['language', 'level', 'lessons', 'price']) {
      const cell = row.insertCell();
      cell.className = 'p-2';
      cell.textContent = course[key];
    }
    const actions = row.insertCell();
    actions.className = 'p-2';
    const box = document.createElement('div');
    box.className = 'flex justify-end gap-2';
    box.append(
      button('Изменить', 'bg-primary text-white', () => setEditing(course)),
      button('Удалить', 'bg-danger text-white', async () => {
        if (!confirm(`Удалить курс «${course.language}, ${course.level}»?`)) return;
        if (editId === course.id) setEditing(null);
        await deleteDoc(doc(db, 'courses', course.id)).catch(showError);
      }),
    );
    actions.append(box);
    return row;
  }));

  $('empty').hidden = found.length > 0;
  $('empty').textContent = courses.length ? 'Ничего не найдено' : 'Курсов пока нет';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  $('error').textContent = '';
  const data = Object.fromEntries(new FormData(form));
  const course = {
    language: data.language.trim(),
    level: data.level.trim(),
    lessons: Number(data.lessons),
    price: Number(data.price),
  };
  if (!course.language || !course.level) {
    $('error').textContent = 'Заполните все поля';
    return;
  }
  $('submit').disabled = true;
  try {
    if (editId) await updateDoc(doc(db, 'courses', editId), course);
    else await addDoc(coursesRef, course);
    setEditing(null);
  } catch (e) {
    showError(e);
  } finally {
    $('submit').disabled = false;
  }
});

$('cancel').addEventListener('click', () => setEditing(null));
$('search').addEventListener('input', render);
$('logout').addEventListener('click', () => signOut(auth).catch(showError));

onAuthStateChanged(auth, async (user) => {
  unsubscribe?.();
  $('panel').hidden = true;
  $('status').hidden = false;
  if (!user) return location.replace('/');

  try {
    if (!(await isAdmin(user))) {
      $('status').textContent = 'Нет доступа';
      const back = document.createElement('a');
      back.href = '/';
      back.className = 'mt-4 block text-primary underline';
      back.textContent = 'На страницу входа';
      $('status').append(back);
      return;
    }
  } catch (e) {
    $('status').textContent = `Ошибка: ${e.message}`;
    return;
  }

  $('status').hidden = true;
  $('panel').hidden = false;
  unsubscribe = onSnapshot(query(coursesRef, orderBy('language')), (snap) => {
    courses = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    render();
  }, showError);
});
