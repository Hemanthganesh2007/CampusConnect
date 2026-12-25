
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({

    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    dueDate: {
        type: Date,
        default: null
    },

    completed: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
