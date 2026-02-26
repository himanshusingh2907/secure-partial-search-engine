import dotenv from "dotenv";

dotenv.config();

console.log("Loaded ENCRYPTION_KEY:", process.env.ENCRYPTION_KEY);

if (!process.env.ENCRYPTION_KEY) {
  throw new Error("ENCRYPTION_KEY missing in .env");
}