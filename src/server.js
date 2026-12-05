
require("dotenv").config();

const express = require("express");
const { initDb } = require("./db");
const userRoutes = require("./userRoutes");

const app = express();

app.use(express.json());

app.use("/users", userRoutes);

app.get("/", (req, res) => {
    res.send("Backend Assignment API Running");
});

if (require.main === module) {
    initDb()
        .then(() => {
            app.listen(process.env.PORT || 3000, () => {
                console.log("Server running on port 3000");
            });
        })
        .catch((error) => {
            console.error("Database connection failed:", error);
            process.exit(1);
        });
}

module.exports = app;
