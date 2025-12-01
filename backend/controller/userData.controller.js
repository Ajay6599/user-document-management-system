const fs = require('fs');
const csv = require('csv-parser');
const { userDataModel } = require('../models/userData.model');
const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');
const archiver = require('archiver');

const userDataController = {
    uploadCSVFile: async (req, res) => {
        try {
            const csvArr = [];

            // If file null
            if (!req.file) {
                return res.status(400).json({ success: false, msg: "CSV file is not uploaded." });
            }

            // Read the file path
            const fsStream = fs.createReadStream(req.file.path).pipe(csv());

            // Push file in arr
            fsStream.on("data", (data) => csvArr.push(data));

            fsStream.on("end", async () => {
                await userDataModel.insertMany(csvArr);
                res.status(200).json({ success: true, msg: "CSV Uploaded Successfully" });
            });

        } catch (error) {
            console.error("upload catch Err: ", error);
            res.status(500).json({ success: false, msg: "Something went wrong", err: error.message });
        }
    },
    getUser: async (req, res) => {
        const users = await userDataModel.find();
        res.status(201).json({ success: true, users });
    },
    convertPdf: async (req, res) => {
        try {
            const users = await userDataModel.find();

            for (const user of users) {
                const pdfObj = new PDFDocument();

                const pdfPath = `pdfs/${user.id}.pdf`;

                pdfObj.pipe(fs.createWriteStream(pdfPath));
                pdfObj.text(`Name: ${user.name}`);
                pdfObj.text(`Email: ${user.email}`);
                pdfObj.text(`Message: ${user.message}`);
                pdfObj.end();

                user.pdfPath = pdfPath;
                await user.save();
            };

            res.status(201).json({ success: true, msg: "PDF Generated Successfully" });
        } catch (error) {
            console.error("Generate PDF Err: ", error);
            res.status(500).json({ success: false, msg: "PDF Generation Failed", err: error.message });
        }
    },
    sendEmails: async (req, res) => {
        const { id } = req.body;

        try {
            const users = await userDataModel.find({ _id: { $in: id } });

            let mailTransport = nodemailer.createTransport({
                service: "gmail",
                auth: {
                    user: "yourEmail@gmail.com",
                    pass: "yourPassword"
                }
            });

            await Promise.all(users.map(user =>
                mailTransport.sendMail({
                    from: "Admin",
                    to: user.email,
                    subject: "Your Document",
                    text: "Please find the attached PDF.",
                    attachments: [{ path: user.pdfPath }]
                })
            ));

            res.status(201).json({ success: true, msg: "Emails Sent!" });
        } catch (error) {
            console.log("SentEmails Err: ", error);
            res.status(500).json({ success: false, msg: "Email sending failed", err: error.message });
        }
    },
    downloadZIP: async (req, res) => {
        try {
            if (!fs.existsSync("zip")) fs.mkdirSync("zip");

            const zipFileStream = fs.createWriteStream("zip/files.zip");
            const zipArchive = archiver("zip");

            zipArchive.pipe(zipFileStream);

            const users = await userDataModel.find();

            for (const user of users) {
                if (user.pdfPath) zipArchive.file(user.pdfPath, { name: `${user.name}.pdf` });
            }

            zipArchive.finalize();

            zipFileStream.on("close", () => {
                res.download("zip/files.zip");
            });

            zipArchive.on("error", (err) => {
                console.log("Archiver Err: ", err);
                res.status(500).json({ success: false, message: "ZIP creation failed", error: err.message });
            });
        } catch (error) {
            console.log("ZIP Err: ", error);
            res.status(500).json({ success: false, msg: "Something went wrong", err: error.message });
        }
    }
};

module.exports = { userDataController };