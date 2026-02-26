// import crypto from "crypto";

// const algorithm = "aes-256-cbc";
// console.log("ENCRYPTION_KEY:", process.env.ENCRYPTION_KEY);
// const secretKey = crypto
//   .createHash("sha256")
//   .update(process.env.ENCRYPTION_KEY)
//   .digest("base64")
//   .substring(0, 32);

// // 🔹 Deterministic Encryption (Fixed IV)
// const fixedIV = Buffer.alloc(16, 0);

// export const encryptDeterministic = (text) => {
//   const cipher = crypto.createCipheriv(
//     algorithm,
//     Buffer.from(secretKey),
//     fixedIV
//   );
//   let encrypted = cipher.update(text);
//   encrypted = Buffer.concat([encrypted, cipher.final()]);
//   return encrypted.toString("hex");
// };

// export const decryptDeterministic = (encryptedText) => {
//   const decipher = crypto.createDecipheriv(
//     algorithm,
//     Buffer.from(secretKey),
//     fixedIV
//   );
//   let decrypted = decipher.update(Buffer.from(encryptedText, "hex"));
//   decrypted = Buffer.concat([decrypted, decipher.final()]);
//   return decrypted.toString();
// };

// // 🔹 Random Encryption (Secure)
// export const encryptRandom = (text) => {
//   const iv = crypto.randomBytes(16);
//   const cipher = crypto.createCipheriv(
//     algorithm,
//     Buffer.from(secretKey),
//     iv
//   );
//   let encrypted = cipher.update(text);
//   encrypted = Buffer.concat([encrypted, cipher.final()]);
//   return iv.toString("hex") + ":" + encrypted.toString("hex");
// };

// export const decryptRandom = (text) => {
//   const parts = text.split(":");
//   const iv = Buffer.from(parts.shift(), "hex");
//   const encryptedText = Buffer.from(parts.join(":"), "hex");
//   const decipher = crypto.createDecipheriv(
//     algorithm,
//     Buffer.from(secretKey),
//     iv
//   );
//   let decrypted = decipher.update(encryptedText);
//   decrypted = Buffer.concat([decrypted, decipher.final()]);
//   return decrypted.toString();
// }; 
import dotenv from "dotenv";
dotenv.config();  
import crypto from "crypto";

const algorithm = "aes-256-gcm";

const key = crypto
  .createHash("sha256")
  .update(process.env.ENCRYPTION_KEY)
  .digest();

export function encrypt(text) {
  const iv = crypto.randomBytes(12); // GCM recommended
  const cipher = crypto.createCipheriv(algorithm, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final()
  ]);

  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, encrypted]).toString("base64");
}

export function decrypt(payload) {
  const data = Buffer.from(payload, "base64");

  const iv = data.subarray(0, 12);
  const authTag = data.subarray(12, 28);
  const encrypted = data.subarray(28);

  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final()
  ]);

  return decrypted.toString();
}