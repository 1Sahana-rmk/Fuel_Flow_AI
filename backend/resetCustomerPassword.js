require("dotenv").config();

const bcrypt = require("bcryptjs");
const readline = require("readline");
const pool = require("./config/db");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question("Enter a NEW customer password: ", async (password) => {
    try {
        if (!password || password.length < 6) {
            console.log("Password must contain at least 6 characters.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `UPDATE users
             SET password = $1
             WHERE email = $2 AND role = 'customer'
             RETURNING id, email, role`,
            [hashedPassword, "securitytest@gmail.com"]
        );

        if (result.rows.length === 0) {
            console.log("Customer account not found.");
        } else {
            console.log("Customer password updated successfully!");
            console.log(result.rows[0]);
        }

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        rl.close();
        await pool.end();
    }
});
