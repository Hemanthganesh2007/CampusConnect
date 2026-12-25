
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
        validate: {
            validator: function(subjects) {
                return subjects.length >= 5;
            },
            message: "Each semester must contain at least 5 subjects."
        }
    },
    sgpa: {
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
