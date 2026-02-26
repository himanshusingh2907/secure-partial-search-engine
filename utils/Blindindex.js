// import crypto from "crypto";

// // Use a separate secret for HMAC — add BLIND_INDEX_SECRET to your .env
// // Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
// const HMAC_SECRET = process.env.BLIND_INDEX_SECRET;
// if (!HMAC_SECRET) {
//   throw new Error("BLIND_INDEX_SECRET missing");
// }

// const NGRAM_SIZE = 3; // trigrams → "Himanshu" → ["him","ima","man","ans","nsh","shu"]

// function generateNgrams(text) {
//   const s = text.toLowerCase().trim();
//   if (s.length < NGRAM_SIZE) return [s]; // handle short names
//   const grams = [];
//   for (let i = 0; i <= s.length - NGRAM_SIZE; i++) {
//     grams.push(s.substring(i, i + NGRAM_SIZE));
//   }
//   return [...new Set(grams)]; // deduplicate
// }

// function hmac(ngram) {
//   return crypto.createHmac("sha256", HMAC_SECRET).update(ngram).digest("hex");
// }

// // Call this when SAVING → returns array to store in name_index
// export function buildBlindIndex(plainTextName) {
//   if (!plainTextName) return [];
//   return generateNgrams(plainTextName).map(hmac);
// }

// // Call this when SEARCHING → returns array of hashes to $in query
// export function buildSearchHashes(query) {
//   const q = query.trim();
//   if (q.length < NGRAM_SIZE) {
//     throw new Error("Search query must be at least 3 characters");
//   }
//   return generateNgrams(q).map(hmac);
// }
import crypto from "crypto";

const SECRET = process.env.BLIND_INDEX_SECRET;
const NGRAM_SIZE = 4; // 4-gram

function normalize(text) {
  return text.toLowerCase().trim().normalize("NFKC");
}

function generateNgrams(text) {
  const s = normalize(text);
  if (s.length < NGRAM_SIZE) return [s];

  const grams = [];
  for (let i = 0; i <= s.length - NGRAM_SIZE; i++) {
    grams.push(s.slice(i, i + NGRAM_SIZE));
  }
  return [...new Set(grams)];
}

function hmac(value) {
  return crypto
    .createHmac("sha256", SECRET)
    .update(value)
    .digest()
    .subarray(0, 16); // 128-bit
}

export function buildIndex(text) {
  if (!text) return [];
  return generateNgrams(text).map(hmac);
}

export function buildSearchHashes(query) {
  return generateNgrams(query).map(hmac);
}