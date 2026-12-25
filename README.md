# Школа иностранных языков

Веб-приложение для ведения списка курсов. Администратор добавляет, изменяет и удаляет курсы и ищет их по языку. У курса есть язык, уровень, количество занятий и стоимость.

Стек: Node.js (Express), HTML, Tailwind CSS, Firebase Authentication, Cloud Firestore.

## Настройка Firebase

1. Создайте проект в [консоли Firebase](https://console.firebase.google.com/).
2. В Authentication включите способ входа Email/Password.
3. Создайте базу Cloud Firestore и вставьте на вкладке Rules содержимое файла `firestore.rules`, затем нажмите Publish.
4. В настройках проекта добавьте веб-приложение и перенесите его конфигурацию в `public/js/firebase-config.js`.

## Запуск

```
npm install
npm start
```

Приложение откроется на http://localhost:3000.

## Роли

При регистрации в коллекции `users` создаётся документ с ролью `user`, такой пользователь видит сообщение «Нет доступа». Чтобы сделать его администратором, откройте этот документ в консоли Firestore, замените значение поля `role` на `admin` и войдите заново.

## Docker

```
docker build -t language-school .
docker run -p 3000:3000 language-school
```
