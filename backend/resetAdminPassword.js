
require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("./config/db");
const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function resetAdminPassword() {
    try {
        const email = "customer1@gmail.com";

        const newPassword = await new Promise((resolve) => {
            rl.question("Enter your new admin password: ", resolve);
        });

        if (newPassword.length < 6) {
            console.log("Password must contain at least 6 characters.");
            return;
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const result = await pool.query(
            `UPDATE users
             SET password = $1
             WHERE email = $2 AND role = 'admin'
             RETURNING id, name, email, role`,
            [hashedPassword, email]
        );

        if (result.rows.length === 0) {
            console.log("Admin account not found.");
        } else {
            console.log("\nAdmin password reset successful!");
            console.log(result.rows[0]);
        }

    } catch (error) {
        console.error("Password reset error:", error.message);
    } finally {
        rl.close();
        await pool.end();
    }
}

resetAdminPassword();
