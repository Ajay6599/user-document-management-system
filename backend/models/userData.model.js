const mongoose = require('mongoose');

const userDataSchema = mongoose.Schema({
    name: String,
    email: String,
    message: String,
    pdfPath: String
}, {versionKey: false, timeStamps: true});

const userDataModel = mongoose.model('UserData', userDataSchema);

module.exports = { userDataModel };