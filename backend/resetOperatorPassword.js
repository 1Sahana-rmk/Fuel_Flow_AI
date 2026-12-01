
require("dotenv").config();

const bcrypt = require("bcryptjs");
const readline = require("readline");
const pool = require("./config/db");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question("Enter a NEW operator password: ", async (password) => {
    try {
        if (!password || password.length < 6) {
            console.log("Password must contain at least 6 characters.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `UPDATE users
             SET password = $1
             WHERE email = $2 AND role = 'operator'
             RETURNING id, email, role`,
            [hashedPassword, "testuser@gmail.com"]
        );

        if (result.rows.length === 0) {
            console.log("Operator account not found.");
        } else {
            console.log("Operator password updated successfully!");
        }

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        rl.close();
        await pool.end();
    }
});
