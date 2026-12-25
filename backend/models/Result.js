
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
        default: "Not Applicable"
    },
    gradePoint: {
        type: Number,
        default: null
    }
});

const semesterSchema = new mongoose.Schema({
    semester: {
        type: Number,
        required: true
    },
    subjects: {
        type: [subjectSchema],
        default: [],
        validate: {
            validator: function(subjects) {
                return subjects.length === 0 || subjects.length >= 5;
            },
            message: "A semester must have either zero or at least five subjects."
        }
    },
    sgpa: {
        type: Number,
        default: null
    },
    cgpa: {
        type: Number,
        default: null
    }
});

const resultSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
        unique: true
    },
    semesters: {
        type: [semesterSchema],
        default: []
    },
    cgpa: {
        type: Number,
        default: null
    }
});

module.exports = mongoose.model("Result", resultSchema);
