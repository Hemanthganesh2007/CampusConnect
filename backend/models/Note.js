const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    }
}, { timestamps: true });

const Note = mongoose.model("Note", noteSchema);

module.exports = Note;