
const mongoose = require("mongoose");

const lostFoundSchema = new mongoose.Schema({

    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    item: {
        type: String,
        required: true,
        trim: true
    },

    status: {
        type: String,
        enum: ["Recorded", "Found", "Returned to Owner"],
        default: "Recorded"
    }

}, { timestamps: true });

const LostFound = mongoose.model("LostFound", lostFoundSchema);

module.exports = LostFound;
