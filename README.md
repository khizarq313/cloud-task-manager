# ☁️ Cloud Task Manager

A simple cloud-based task manager built with Angular and Firebase. This app allows users to manage their daily tasks with authentication and real-time database syncing.

---

## 🚀 Features

- Add and delete tasks  
- Toggle tasks between Active and Completed  
- Secure user authentication (Login / Signup)  
- Real-time data storage with Firebase Firestore  
- Deployed using Firebase Hosting  
- Fast and responsive UI  

---

## 🛠️ Tech Stack

- Frontend: Angular  
- Styling: SCSS  
- State Management: Angular Services  
- Authentication: Firebase Auth  
- Database: Firebase Firestore  
- Hosting: Firebase Hosting  

---

## 📂 Project Structure

```
cloud-task-manager/
│── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── auth.guard.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── task-api.service.ts
│   │   │   ├── task.model.ts
│   │   │
│   │   ├── pages/
│   │   │   ├── auth-page/
│   │   │   ├── dashboard-page/
│   │   │
│   │   ├── app.routes.ts
│   │   ├── app.config.ts
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.scss
│   │
│   ├── index.html
│   ├── main.ts
│   ├── styles.scss
│
│── public/
│── firebase.json
│── .firebaserc
│── angular.json
│── package.json
│── README.md
```

---

## 🔐 Authentication

Firebase Authentication is used for:

- User Signup  
- User Login  
- Session handling  
- Protected routes using Auth Guard  

---

## ☁️ Database

- Firebase Firestore is used to store tasks  
- Each user has their own task collection  
- Real-time updates reflect instantly in UI  

---

## 🌍 Live Demo

Link 1: https://cloud-task-manager-da0d8.web.app/auth
Link 2: https://cloud-task-manager-da0d8.firebaseapp.com/
---

## ⚙️ Installation & Setup

1. Clone the repository  

```
git clone https://github.com/your-username/cloud-task-manager.git
```

2. Navigate to the project  

```
cd cloud-task-manager
```

3. Install dependencies  

```
npm install
```

4. Add Firebase configuration  

- Create a Firebase project  
- Add your config in app.config.ts or environment file  

5. Run the app  

```
ng serve
```

---

## 🚀 Deployment

Build the project  

```
ng build
```

Deploy using Firebase  

```
firebase deploy
```

---

## 📌 Future Improvements

- Edit tasks  
- Add due dates  
- Search & filter tasks  
- Dark mode  
- PWA support  

---

## 🤝 Contributing

Feel free to fork this repo and submit pull requests.

---

## 📄 License

MIT License  

---

## 👨‍💻 Author

Khizar Qureshi  
GitHub: https://github.com/khizarq313