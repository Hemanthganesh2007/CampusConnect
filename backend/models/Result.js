
const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
    subject: {
        type: String,
        required: true
    },
    credits: {
        type: Number,
        required: true
    },
    grade: {
        type: String,
        required: true
    },
    gradePoint: {
        type: Number,
        required: true
    }
});

const semesterSchema = new mongoose.Schema({
    semester: {
        type: Number,
        required: true
    },
    subjects: [subjectSchema],
    sgpa: {
        type: Number,
        required: true
    }
});

const resultSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
        unique: true
    },
    semesters: [semesterSchema],
    cgpa: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model("Result", resultSchema);
