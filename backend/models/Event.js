
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({

    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    date: {
        type: Date,
        required: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    }

}, { timestamps: true });

const Event = mongoose.model("Event", eventSchema);

module.exports = Event;
