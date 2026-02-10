const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

mongoose
    .connect("mongodb+srv://sona:123@cluster0.zno2gxt.mongodb.net/passkey")

    .then(() => console.log("Connected to DB"))
    .catch(() => console.log("Connection Failed"));

const Credential = mongoose.model("credential", {}, "bulkmail");

app.post("/sendemail", async (req, res) => {
    const { msg, emails } = req.body;

    Credential.find()
        .then((data) => {
            if (!data.length) {
                console.log("No credentials found in DB");
                return res.send(false);
            }

            const creds = data[0].toJSON();
            
            const transporter = nodemailer.createTransport({
                service: "gmail",
                auth: {
                    user: data[0].toJSON().user,
                    pass: data[0].toJSON().pass,
                },
            });

            new Promise(async (resolve, reject) => {
                try {
                    for (let i = 0; i < emails.length; i++) {
                        await transporter.sendMail({
                            from: data[0].toJSON().user,
                            to: emails[i],
                            subject: "A message from Bulkmail App",
                            text: msg,
                        });
                        console.log("email sent to:", emails[i]);
                    }
                    resolve("Success");
                } catch (error) {
                    console.log(error);
                    reject("Failed");
                }
            })
                .then(() => res.send(true))
                .catch(() => res.send(false));
        })
        .catch((err) => {
            console.log(err);
            res.send(false);
        });
});

app.listen(5001, () => {
    console.log("Server Started on port 5001...");
});
