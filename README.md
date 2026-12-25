# CampusConnect 🎓

CampusConnect is a full-stack student portal designed to help students manage their academic and campus activities in one place.

## 🌐 Live Demo

[Visit CampusConnect](https://campusconnect-frontend-b4gf.onrender.com)

## ✨ Features

- **Student Authentication:** Secure signup and login.
- **Student Profile:** View and update personal information.
- **Profile Photo Upload:** Cloud-based image storage using Cloudinary.
- **Task Management:** Add, complete, and delete tasks.
- **Notes Management:** Create and manage personal notes.
- **Attendance Tracker:** Track subject-wise attendance.
- **Events:** Add and manage upcoming campus events.
- **Lost & Found:** Share lost and found item information.
- **Notifications:** Receive updates and reminders.
- **Examination Results:** View student grade cards.
- **Calendar:** Navigate dates and view calendar information.

## 🛠️ Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

### Cloud Storage
- Cloudinary
- Multer

## 📂 Project Structure

```text
CampusConnect/
│
├── backend/
│   ├── models/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Hemanthganesh2007/CampusConnect.git
```

### 2. Open the project

```bash
cd CampusConnect
```

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend folder.

Add your own configuration:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Never upload your `.env` file to GitHub.

### 5. Start the backend

```bash
node server.js
```

### 6. Run the frontend

Open `index.html` in your browser or use the VS Code Live Server extension.

## 🔐 Security

- Password hashing using bcrypt.
- JWT-based authentication.
- Protected backend API routes.
- Environment variables for sensitive credentials.
- Profile photo upload validation.

## 👨‍💻 Developer

**Hemanth Ganesh Karri**

- GitHub: [Hemanthganesh2007](https://github.com/Hemanthganesh2007)

## 📌 Project Status

Developed as a full-stack web development project to simplify student campus activity management.