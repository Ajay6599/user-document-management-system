const express = require('express');
const multer = require('multer');
const { userDataController } = require('../controller/userData.controller');

const fileRouter = express.Router();

const uploadFile = multer({ dest: "uploads/" });

fileRouter.post('/upload-file', uploadFile.single("file"), userDataController.uploadCSVFile);
fileRouter.get('/users', userDataController.getUser);
fileRouter.get('/generate-pdf', userDataController.convertPdf);
fileRouter.post('/send-email', userDataController.sendEmails);
fileRouter.get('/download-zip', userDataController.downloadZIP);

module.exports = { fileRouter };