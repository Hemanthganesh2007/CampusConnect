const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");

require("dotenv").config();
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}



const Student = require("./models/Student");
const Task = require("./models/task");
const Note = require("./models/Note");
const LostFound = require("./models/LostFound");
const Event = require("./models/Event");
const Notification = require("./models/Notification");
const Attendance = require("./models/Attendance");
const Result = require("./models/Result");

const app = express();
const PORT = process.env.PORT || 3000;


// ========================================
// 1. MIDDLEWARE
// ========================================

app.use(cors());
app.use(express.json());

// ========================================
// 2. PROFILE PHOTO UPLOAD CONFIGURATION
// ========================================

// CLOUDINARY STORAGE CONFIGURATION

const storage = new CloudinaryStorage({

    cloudinary: cloudinary,

    params: {
        folder: "campusconnect/profile-photos",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [
            {
                width: 500,
                height: 500,
                crop: "limit"
            }
        ]
    }

});


// MULTER CONFIGURATION

const upload = multer({

    storage: storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: function(req, file, cb) {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WebP images are allowed."));
        }

    }

});


// HANDLE UPLOAD ERRORS

function handlePhotoUpload(req, res, next) {

    upload.single("photo")(req, res, function(error) {

        if (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });

        }

        next();

    });

}
// ========================================
// 3. HOME API
// ========================================

app.get("/", (req, res) => {

    res.send("Welcome to CampusConnect Backend!");

});


// ========================================
// 4. TEST API
// ========================================

app.get("/api/test", (req, res) => {

    res.json({
        success: true,
        message: "CampusConnect API is working!"
    });

});


// ========================================
// 5. STUDENT REGISTRATION API
// ========================================

app.post("/api/register", async (req, res) => {

    try {

        const {
            name,
            mobile,
            dob,
            department,
            gender,
            email,
            password
        } = req.body;

        if (!name || !mobile || !dob || !department ||
            !gender || !email || !password) {

            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });

        }

        if (!/^[0-9]{10}$/.test(mobile)) {

            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number."
            });

        }

        if (password.length < 6) {

            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingStudent = await Student.findOne({
            email: normalizedEmail
        });

        if (existingStudent) {

            return res.status(409).json({
                success: false,
                message: "Account already exists! Please login."
            });

        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const rollNumber = normalizedEmail.split("@")[0];

        const newStudent = new Student({

            name,
            mobile,
            dob,
            department,
            gender,
            email: normalizedEmail,
            password: hashedPassword,
            rollNumber

        });

        await newStudent.save();

        res.status(201).json({

            success: true,

            message: "Account created successfully! Please login.",

            student: {
                name: newStudent.name,
                email: newStudent.email,
                rollNumber: newStudent.rollNumber
            }

        });

    } catch (error) {

        console.error("Registration Error:", error);

        if (error.code === 11000) {

            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });

        }

        res.status(500).json({
            success: false,
            message: "Server error during registration."
        });

    }

});


// ========================================
// 6. STUDENT LOGIN API
// ========================================

app.post("/api/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: "Please enter email and password."
            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        const student = await Student.findOne({
            email: normalizedEmail
        });

        if (!student) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }

        const passwordMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!passwordMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }

        const token = jwt.sign(

            {
                studentId: student._id
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }

        );

        res.status(200).json({

            success: true,

            message: "Login successful!",

            token: token,

            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                mobile: student.mobile,
                dob: student.dob,
                department: student.department,
                gender: student.gender,
                rollNumber: student.rollNumber,
                photo: student.photo
            }

        });

    } catch (error) {

        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error during login."
        });

    }

});


// ========================================
// 7. AUTHENTICATION MIDDLEWARE
// ========================================

function authenticateToken(req, res, next) {

    const authHeader = req.headers["authorization"];

    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {

        return res.status(401).json({
            success: false,
            message: "Access denied. Please login."
        });

    }

    jwt.verify(token, process.env.JWT_SECRET, (error, decoded) => {

        if (error) {

            return res.status(403).json({
                success: false,
                message: "Invalid or expired token."
            });

        }

        req.studentId = decoded.studentId;

        next();

    });

}


// ========================================
// EXAMINATION RESULTS API
// ========================================


const semesterSubjects = {
    1: [
        { subject: "Environment and Safety Engineering", credits: 3 },
        { subject: "Electrochemistry and Conducting Polymers", credits: 3 },
        { subject: "Basic Electronics Engineering", credits: 3 },
        { subject: "Mathematics I", credits: 3 },
        { subject: "Communicative English", credits: 2 },
        { subject: "Computer Aided Drawing and Graphics", credits: 2 },
        { subject: "Chemistry Laboratory", credits: 2 },
        { subject: "Physical Education I", credits: 1 }
    ],

    2: [
        { subject: "Basic Electrical Engineering", credits: 3 },
        { subject: "Mathematics II", credits: 3 },
        { subject: "Basic Thermal Engineering", credits: 3 },
        { subject: "Electromagnetic and Quantum Physics", credits: 3 },
        { subject: "Biology", credits: 2 },
        { subject: "Value Education and Ethics", credits: 1 },
        { subject: "Programming for Problem Solving", credits: 2 },
        { subject: "Workshop Practice", credits: 2 },
        { subject: "Physics Laboratory", credits: 2 }
    ],

    3: [
        { subject: "Signals and Networks", credits: 3 },
        { subject: "Analog Electronics", credits: 3 },
        { subject: "Probability and Statistics", credits: 3 },
        { subject: "Introduction to AI and ML", credits: 2 },
        { subject: "Language Learning through Science Fiction", credits: 2 },
        { subject: "Analog Electronics Laboratory", credits: 2 },
        { subject: "Circuit Simulation Laboratory", credits: 2 },
        { subject: "Personality Development", credits: 1 },
        { subject: "Basic Electrical Engineering Laboratory", credits: 1 }
    ],

    4: [
        { subject: "Digital Electronics", credits: 3 },
        { subject: "Electrical and Electronic Measurements", credits: 3 },
        { subject: "Electromagnetic Theory", credits: 3 },
        { subject: "Introduction to IoT", credits: 2 },
        { subject: "Health Economics and Policy", credits: 2 },
        { subject: "Digital Electronics and HDL Laboratory", credits: 2 },
        { subject: "Microprocessors Laboratory", credits: 1 },
        { subject: "AI and ML Laboratory", credits: 1 },
        { subject: "Entrepreneurship", credits: 1 },
        { subject: "System Modelling and Design Laboratory", credits: 1 },
        { subject: "Language Laboratory", credits: 1 }
    ],

    5: [
        { subject: "Control System Engineering", credits: 3 },
        { subject: "Principles of Communication Systems", credits: 3 },
        { subject: "Microwave Engineering", credits: 3 },
        { subject: "Digital Signal Processing", credits: 3 },
        { subject: "Neural Networks and Deep Learning", credits: 3 },
        { subject: "Electronic System Design", credits: 2 },
        { subject: "Communication Engineering Laboratory", credits: 2 },
        { subject: "Digital Signal Processing Laboratory", credits: 1 }
    ],

    6: [],
    7: [],
    8: []
};



// GRADE POINT MAPPING

const gradePoints = {
    "A+": 10,
    "A": 9,
    "B+": 8,
    "B": 7,
    "C+": 6,
    "C": 5
};


// CALCULATE SGPA

function calculateSGPA(subjects) {

    if (!subjects.length) {
        return null;
    }

    let totalCredits = 0;
    let totalPoints = 0;

    for (const subject of subjects) {

        const point = gradePoints[subject.grade];

        if (point === undefined) {
            return null;
        }

        subject.gradePoint = point;

        totalCredits += subject.credits;
        totalPoints += subject.credits * point;
    }

    return Number((totalPoints / totalCredits).toFixed(2));
}


// CALCULATE CGPA

function calculateSemesterCGPAs(semesters) {

    let totalCredits = 0;
    let totalPoints = 0;
    let latestCGPA = null;

    for (const semester of semesters) {

        semester.cgpa = null;

        if (!semester.subjects || semester.subjects.length === 0) {
            continue;
        }

        let semesterCredits = 0;
        let semesterPoints = 0;
        let valid = true;

        for (const subject of semester.subjects) {

            const point = gradePoints[subject.grade];

            if (
                !Number.isFinite(point) ||
                !Number.isFinite(subject.credits) ||
                subject.credits <= 0
            ) {
                valid = false;
                break;
            }

            subject.gradePoint = point;

            semesterCredits += subject.credits;
            semesterPoints += subject.credits * point;

        }

        if (!valid || semesterCredits === 0) {
            continue;
        }

        totalCredits += semesterCredits;
        totalPoints += semesterPoints;

        latestCGPA = Number(
            (totalPoints / totalCredits).toFixed(2)
        );

        semester.cgpa = latestCGPA;
        console.log(
    "Semester:",
    semester.semester,
    "SGPA:",
    semester.sgpa,
    "CGPA:",
    semester.cgpa
);

    }

    return latestCGPA;
}

// LOAD STUDENT RESULTS

app.get("/api/results", authenticateToken, async (req, res) => {

    try {

        let result = await Result.findOne({
            studentId: req.studentId
        });

        // CREATE OR INITIALIZE ALL EIGHT SEMESTERS

        if (!result || result.semesters.length < 8) {

            const semesters = [];

            for (let number = 1; number <= 8; number++) {

                const subjects = (semesterSubjects[number] || []).map(
                    function(subject) {

                        return {
                            subject: subject.subject,
                            credits: subject.credits,
                            grade: "Not Applicable",
                            gradePoint: null
                        };

                    }
                );

                semesters.push({
                    semester: number,
                    subjects: subjects,
                    sgpa: null
                });

            }

            if (!result) {

                result = new Result({
                    studentId: req.studentId,
                    semesters: semesters,
                    cgpa: null
                });

            } else {

                result.semesters = semesters;
                result.cgpa = null;

            }

        }

        // RECALCULATE SEMESTER SGPA

        for (const semester of result.semesters) {

            semester.sgpa = calculateSGPA(semester.subjects);

        }

      // RECALCULATE SEMESTER-WISE CUMULATIVE CGPA

result.cgpa = calculateSemesterCGPAs(result.semesters);
        console.log(
    "Semester CGPA values before save:",
    result.semesters.map(s => ({
        semester: s.semester,
        sgpa: s.sgpa,
        cgpa: s.cgpa
    }))
);

        await result.save();

        res.status(200).json({
            success: true,
            result: result
        });

    } catch (error) {

        console.error("Results error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load examination results."
        });

    }

});

// ========================================
// 8. UPDATE STUDENT PROFILE API
// ========================================

app.put("/api/profile", authenticateToken, async (req, res) => {

    try {

        const {
            name,
            mobile,
            dob,
            department,
            gender
        } = req.body;

        if (!name || !mobile || !dob || !department || !gender) {

            return res.status(400).json({
                success: false,
                message: "Please fill in all profile details."
            });

        }

        if (!/^[0-9]{10}$/.test(mobile)) {

            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number."
            });

        }

        const student = await Student.findByIdAndUpdate(

            req.studentId,

            {
                name,
                mobile,
                dob,
                department,
                gender
            },

            {
                new: true,
                runValidators: true
            }

        ).select("-password");

        if (!student) {

            return res.status(404).json({
                success: false,
                message: "Student not found."
            });

        }

        res.status(200).json({

            success: true,

            message: "Profile updated successfully!",

            student

        });

    } catch (error) {

        console.error("Profile Update Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });

    }

});


// ========================================
// 9. PROFILE PHOTO UPLOAD API
// ========================================

app.post(
    "/api/profile/photo",
    authenticateToken,
    handlePhotoUpload,
    async (req, res) => {

        try {

            if (!req.file) {

                return res.status(400).json({
                    success: false,
                    message: "Please select a photo."
                });

            }

            const photoPath = req.file.path;

            const student = await Student.findByIdAndUpdate(

                req.studentId,

                {
                    photo: photoPath
                },

                {
                    new: true
                }

            ).select("-password");

            if (!student) {

                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });

            }

            res.status(200).json({

                success: true,

                message: "Profile photo uploaded successfully!",

                student

            });

        } catch (error) {

            console.error("Photo Upload Error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to upload profile photo."
            });

        }

    }
);


// ========================================
// 10. ADD NEW TASK API
// ========================================

app.post("/api/tasks", authenticateToken, async (req, res) => {

    try {

        const { title, description, dueDate } = req.body;

        if (!title || !title.trim()) {

            return res.status(400).json({
                success: false,
                message: "Task title is required."
            });

        }

        const task = new Task({

            studentId: req.studentId,
            title: title.trim(),
            description: description || "",
            dueDate: dueDate || null

        });

        await task.save();

        res.status(201).json({

            success: true,
            message: "Task added successfully!",
            task

        });

    } catch (error) {

        console.error("Add Task Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add task."
        });

    }

});


// ========================================
// 11. GET STUDENT TASKS API
// ========================================

app.get("/api/tasks", authenticateToken, async (req, res) => {

    try {

        const tasks = await Task.find({

            studentId: req.studentId

        }).sort({ createdAt: -1 });

        res.status(200).json({

            success: true,
            tasks

        });

    } catch (error) {

        console.error("Get Tasks Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch tasks."
        });

    }

});


// ========================================
// 12. UPDATE TASK API
// ========================================

app.put("/api/tasks/:id", authenticateToken, async (req, res) => {

    try {

        const { title, description, dueDate, completed } = req.body;

        const updates = {};

        if (title !== undefined) {

            if (typeof title !== "string" || !title.trim()) {

                return res.status(400).json({
                    success: false,
                    message: "Task title cannot be empty."
                });

            }

            updates.title = title.trim();

        }

        if (description !== undefined) {
            updates.description = description;
        }

        if (dueDate !== undefined) {
            updates.dueDate = dueDate || null;
        }

        if (completed !== undefined) {

            if (typeof completed !== "boolean") {

                return res.status(400).json({
                    success: false,
                    message: "Completed must be true or false."
                });

            }

            updates.completed = completed;

        }

        if (Object.keys(updates).length === 0) {

            return res.status(400).json({
                success: false,
                message: "No task details provided to update."
            });

        }

        const task = await Task.findOneAndUpdate(

            {
                _id: req.params.id,
                studentId: req.studentId
            },

            updates,

            {
                new: true,
                runValidators: true
            }

        );

        if (!task) {

            return res.status(404).json({
                success: false,
                message: "Task not found."
            });

        }

        res.status(200).json({

            success: true,
            message: "Task updated successfully!",
            task

        });

    } catch (error) {

        console.error("Update Task Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update task."
        });

    }

});


// ========================================
// 13. DELETE TASK API
// ========================================

app.delete("/api/tasks/:id", authenticateToken, async (req, res) => {

    try {

        const task = await Task.findOneAndDelete({

            _id: req.params.id,
            studentId: req.studentId

        });

        if (!task) {

            return res.status(404).json({
                success: false,
                message: "Task not found."
            });

        }

        res.status(200).json({

            success: true,
            message: "Task deleted successfully!"

        });

    } catch (error) {

        console.error("Delete Task Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete task."
        });

    }

});



// ========================================
// 14. ADD NEW NOTE API
// ========================================

app.post("/api/notes", authenticateToken, async (req, res) => {

    try {

        const { content } = req.body;

        if (!content || !content.trim()) {

            return res.status(400).json({
                success: false,
                message: "Note content is required."
            });

        }

        const note = new Note({

            studentId: req.studentId,
            content: content.trim()

        });

        await note.save();

        res.status(201).json({

            success: true,
            message: "Note saved successfully!",
            note: note

        });

    } catch (error) {

        console.error("Add Note Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save note."
        });

    }

});

// ========================================
// 15. GET STUDENT NOTES API
// ========================================

app.get("/api/notes", authenticateToken, async (req, res) => {

    try {

        const notes = await Note.find({

            studentId: req.studentId

        }).sort({ createdAt: -1 });

        res.status(200).json({

            success: true,
            notes

        });

    } catch (error) {

        console.error("Get Notes Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch notes."
        });

    }

});


// ========================================
// 16. DELETE NOTE API
// ========================================

app.delete("/api/notes/:id", authenticateToken, async (req, res) => {

    try {

        const note = await Note.findOneAndDelete({

            _id: req.params.id,
            studentId: req.studentId

        });

        if (!note) {

            return res.status(404).json({
                success: false,
                message: "Note not found."
            });

        }

        res.status(200).json({

            success: true,
            message: "Note deleted successfully!"

        });

    } catch (error) {

        console.error("Delete Note Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete note."
        });

    }

});

// ========================================
// 17. ADD LOST & FOUND ITEM API
// ========================================

app.post("/api/lost-found", authenticateToken, async (req, res) => {

    try {

        const { item } = req.body;

        if (!item || !item.trim()) {

            return res.status(400).json({
                success: false,
                message: "Item name is required."
            });

        }

        const newItem = new LostFound({

            studentId: req.studentId,
            item: item.trim()

        });

        await newItem.save();

        res.status(201).json({

            success: true,
            message: "Item added successfully!",
            item: newItem

        });

    } catch (error) {

        console.error("Add Lost & Found Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add item."
        });

    }

});


// ========================================
// 18. GET LOST & FOUND ITEMS API
// ========================================


app.get("/api/lost-found", authenticateToken, async (req, res) => {

    try {

        const items = await LostFound.find()
            .populate("studentId", "name department rollNumber")
            .sort({ createdAt: -1 });

        res.status(200).json({

            success: true,
            items

        });

    } catch (error) {

        console.error("Get Lost & Found Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch items."
        });

    }

});

// ========================================
// 19. DELETE LOST & FOUND ITEM API
// ========================================

app.delete("/api/lost-found/:id", authenticateToken, async (req, res) => {

    try {

        const item = await LostFound.findOneAndDelete({

            _id: req.params.id,
            studentId: req.studentId

        });

        if (!item) {

            return res.status(404).json({
                success: false,
                message: "Item not found."
            });

        }

        res.status(200).json({

            success: true,
            message: "Item deleted successfully!"

        });

    } catch (error) {

        console.error("Delete Lost & Found Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete item."
        });

    }

});

// ========================================
// 20. ADD NEW EVENT API
// ========================================

app.post("/api/events", authenticateToken, async (req, res) => {

    try {

        const { name, date, description } = req.body;

        if (!name || !name.trim() || !date || !description || !description.trim()) {

            return res.status(400).json({
                success: false,
                message: "Please fill in all event details."
            });

        }

        const eventDate = new Date(date);

        if (Number.isNaN(eventDate.getTime())) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid event date."
            });

        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        eventDate.setHours(0, 0, 0, 0);

        if (eventDate < today) {

            return res.status(400).json({
                success: false,
                message: "Past event dates are not allowed."
            });

        }

        const newEvent = new Event({

            studentId: req.studentId,
            name: name.trim(),
            date: eventDate,
            description: description.trim()

        });

        await newEvent.save();

        res.status(201).json({

            success: true,
            message: "Event added successfully!",
            event: newEvent

        });

    } catch (error) {

        console.error("Add Event Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add event."
        });

    }

});


// ========================================
// 21. GET STUDENT EVENTS API
// ========================================

app.get("/api/events", authenticateToken, async (req, res) => {

    try {

        const events = await Event.find({

            studentId: req.studentId

        }).sort({ date: 1 });

        res.status(200).json({

            success: true,
            events

        });

    } catch (error) {

        console.error("Get Events Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch events."
        });

    }

});


// ========================================
// 22. DELETE EVENT API
// ========================================

app.delete("/api/events/:id", authenticateToken, async (req, res) => {

    try {

        const event = await Event.findOneAndDelete({

            _id: req.params.id,
            studentId: req.studentId

        });

        if (!event) {

            return res.status(404).json({
                success: false,
                message: "Event not found."
            });

        }

        res.status(200).json({

            success: true,
            message: "Event deleted successfully!"

        });

    } catch (error) {

        console.error("Delete Event Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete event."
        });

    }

});


// ========================================
// 23. ADD NOTIFICATION API
// ========================================

app.post("/api/notifications", authenticateToken, async (req, res) => {

    try {

        const { title, message } = req.body;

        if (!title || !title.trim() || !message || !message.trim()) {

            return res.status(400).json({
                success: false,
                message: "Title and message are required."
            });

        }

        const notification = new Notification({

            studentId: req.studentId,
            title: title.trim(),
            message: message.trim()

        });

        await notification.save();

        res.status(201).json({

            success: true,
            message: "Notification added successfully!",
            notification

        });

    } catch (error) {

        console.error("Add Notification Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add notification."
        });

    }

});


// ========================================
// 24. GET STUDENT NOTIFICATIONS API
// ========================================

app.get("/api/notifications", authenticateToken, async (req, res) => {

    try {

        const notifications = await Notification.find({

            studentId: req.studentId

        }).sort({ createdAt: -1 });

        res.status(200).json({

            success: true,
            notifications

        });

    } catch (error) {

        console.error("Get Notifications Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch notifications."
        });

    }

});


// ========================================
// 25. MARK NOTIFICATION AS READ API
// ========================================

app.put("/api/notifications/:id/read", authenticateToken, async (req, res) => {

    try {

        const notification = await Notification.findOneAndUpdate(

            {
                _id: req.params.id,
                studentId: req.studentId
            },

            {
                read: true
            },

            {
                new: true
            }

        );

        if (!notification) {

            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });

        }

        res.status(200).json({

            success: true,
            message: "Notification marked as read.",
            notification

        });

    } catch (error) {

        console.error("Mark Notification Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update notification."
        });

    }

});


// ========================================
// 26. CLEAR ALL NOTIFICATIONS API
// ========================================

app.delete("/api/notifications", authenticateToken, async (req, res) => {

    try {

        await Notification.deleteMany({

            studentId: req.studentId

        });

        res.status(200).json({

            success: true,
            message: "All notifications cleared successfully!"

        });

    } catch (error) {

        console.error("Clear Notifications Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to clear notifications."
        });

    }

});

// ========================================
// 27. ADD ATTENDANCE API
// ========================================

app.post("/api/attendance", authenticateToken, async (req, res) => {

    try {

        const { subject, date, status } = req.body;

        if (!subject || !subject.trim() || !date || !["Present", "Absent"].includes(status)) {

            return res.status(400).json({
                success: false,
                message: "Please provide valid attendance details."
            });

        }

        const attendance = new Attendance({

            studentId: req.studentId,
            subject: subject.trim(),
            date: date,
            status: status

        });

        await attendance.save();

        res.status(201).json({

            success: true,
            message: "Attendance saved successfully!",
            attendance

        });

    } catch (error) {

        console.error("Add Attendance Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save attendance."
        });

    }

});


// ========================================
// 28. GET ATTENDANCE API
// ========================================

app.get("/api/attendance", authenticateToken, async (req, res) => {

    try {

        const attendance = await Attendance.find({

            studentId: req.studentId

        }).sort({ date: -1 });

        res.status(200).json({

            success: true,
            attendance

        });

    } catch (error) {

        console.error("Get Attendance Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch attendance."
        });

    }

});


// ========================================
// 29. UPDATE ATTENDANCE API
// ========================================

app.put("/api/attendance/:id", authenticateToken, async (req, res) => {

    try {

        const { subject, date, status } = req.body;

        if (
            !subject ||
            !subject.trim() ||
            !date ||
            !["Present", "Absent"].includes(status)
        ) {

            return res.status(400).json({
                success: false,
                message: "Please provide valid attendance details."
            });

        }

        const attendance = await Attendance.findOneAndUpdate(

            {
                _id: req.params.id,
                studentId: req.studentId
            },

            {
                subject: subject.trim(),
                date: date,
                status: status
            },

            {
                new: true,
                runValidators: true
            }

        );

        if (!attendance) {

            return res.status(404).json({
                success: false,
                message: "Attendance record not found."
            });

        }

        res.status(200).json({

            success: true,
            message: "Attendance updated successfully!",
            attendance

        });

    } catch (error) {

        console.error("Update Attendance Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update attendance."
        });

    }

});


// ========================================
// 30. DELETE ATTENDANCE API
// ========================================

app.delete("/api/attendance/:id", authenticateToken, async (req, res) => {

    try {

        const attendance = await Attendance.findOneAndDelete({

            _id: req.params.id,
            studentId: req.studentId

        });

        if (!attendance) {

            return res.status(404).json({
                success: false,
                message: "Attendance record not found."
            });

        }

        res.status(200).json({

            success: true,
            message: "Attendance deleted successfully!"

        });

    } catch (error) {

        console.error("Delete Attendance Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete attendance."
        });

    }

});


// ========================================
// 31. START SERVER AFTER DATABASE CONNECTION
// ========================================

mongoose.connect(process.env.MONGO_URI)

    .then(() => {

        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {

            console.log(
                `CampusConnect server running on port ${PORT}`
            );

        });

    })

    .catch((error) => {

        console.log(
            "MongoDB connection failed:",
            error.message
        );

    });
