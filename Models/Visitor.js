const mongoose = require ("mongoose");

const visitorSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true
    },
    email : {
        type : String,
        required : true
    },
    photo : {
        type : String,
    },
    idProof : {
        type : String
    },
    purpose : {
        type : String,
        required : true
    },
    host : {
        type: String,
        required: true
    },
    status : {
        type : String,
           enum: ["pending", "approved", "rejected","checked-in", "checked-out"],
         default: "pending",
    },
    rejectionReason: {
        type: String,
        default: ""
    },
    phone: {
        type: String,
        index: true   // index for fast phone lookup
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    createdByRole: {
        type: String,
        enum: ["admin", "security", "employee", "visitor", "watchman", "self"],
        default: "self"
    }
}, {timestamps : true});

module.exports = mongoose.model("Visitor", visitorSchema)