const { Pool } = require("pg")
require("dotenv").config()
console.log("Database configuration check:")
console.log("User:", process.env.DB_USER)
console.log("Host:", process.env.DB_HOST)
console.log("Database:", process.env.DB_NAME)
console.log("Port:", process.env.DB_PORT)
console.log("Password loaded:", Boolean(process.env.DB_PASSWORD))

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
})

module.exports = pool