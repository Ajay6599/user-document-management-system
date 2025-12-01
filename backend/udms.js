// require('dotenv').config();
const express = require('express');
const { connection } = require('./connection/config');
const { fileRouter } = require('./routes/userData.routes');
const cors = require('cors');

const app = express();
const port = 8080;

app.use(cors());
app.use(express.json());

app.use("/files/api", fileRouter);

app.listen(port, async () => {
    try {
        await connection;
        console.log("Connected with Db");
        console.log(`Server has running at http://localhost:${port}`);
    } catch (error) {
        console.log("Error: ", error);
    }
});
