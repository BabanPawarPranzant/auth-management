//src/config/db.js
import pkg from "pg";
import dotenv from "dotenv";
dotenv.config();

const { Pool } = pkg;

const poolConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
};

// Optional SSL support for remote DBs. Enable with DB_SSL=true in .env
if (String(process.env.DB_SSL).toLowerCase() === "true") {
  poolConfig.ssl = { rejectUnauthorized: false };
}

export const pool = new Pool(poolConfig);

// Handle unexpected errors from idle clients to avoid crashing the process
pool.on("error", (err) => {
  console.error("Unexpected error on idle PostgreSQL client:", err);
});

pool
  .connect()
  .then((client) => {
    client.release();
    console.log("PostgreSQL Connected");
  })
  .catch((err) => console.error("DB Connection Error:", err));
