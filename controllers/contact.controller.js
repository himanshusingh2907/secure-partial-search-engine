// import Contact from "../models/contact.js";
// import {
//   encryptDeterministic,
//   decryptDeterministic,
//   encryptRandom,
//   decryptRandom,
// } from "../utils/encryption.js";
// import { buildBlindIndex, buildSearchHashes } from "../utils/Blindindex.js";

// // ─── Create Contact ──────────────────────────────────────────────
// // CHANGED: now also builds name_index before saving
// export const createContact = async (req, res) => {
//   try {
//     const { name, phone, email } = req.body;
//     if (!name || !phone || !email) {
//       return res.status(400).json({ message: "the fields are empty" });
//     }

//     const encryptedEmail = encryptDeterministic(email);
//     const encryptedName = encryptRandom(name);
//     const encryptedPhone = encryptRandom(phone);

//     // ── NEW: build blind index from PLAINTEXT name before encrypting ──
//     const nameIndex = buildBlindIndex(name);

//     await Contact.create({
//       name: encryptedName,
//       phone: encryptedPhone,
//       email: encryptedEmail,
//       name_index: nameIndex, // ← store the index
//     });

//     res.status(201).json({ message: "contact is created" });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // ─── Search by Email (your existing function, unchanged) ─────────
// export const searchContact = async (req, res) => {
//   try {
//     const { email } = req.query;
//     if (!email) {
//       return res.status(400).json({ message: "plss enter the email" });
//     }

//     const encryptedEmail = encryptDeterministic(email);
//     const contact = await Contact.findOne({ email: encryptedEmail });

//     if (!contact) {
//       return res.status(404).json({ message: "the user is not present" });
//     }

//     res.status(200).json({
//       id: contact._id,
//       email: decryptDeterministic(contact.email),
//       phone: decryptRandom(contact.phone),
//       name: decryptRandom(contact.name),
//     });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // ─── NEW: Search by partial name using blind index ───────────────
// // e.g. query = "him" → returns Himanshu, Himani, etc.
// export const searchByName = async (req, res) => {
//   try {
//     const { q } = req.query; // GET /contacts/search-name?q=him

//     if (!q || q.trim().length < 3) {
//       return res
//         .status(400)
//         .json({ message: "Query must be at least 3 characters" });
//     }

//     // Hash the search query into trigrams
//     const searchHashes = buildSearchHashes(q);

//     // Find docs whose name_index contains ANY of the hashes
//     const contacts = await Contact.find({
//       name_index: { $all: searchHashes },
//     }).limit(20);

//     if (contacts.length === 0) {
//       return res.status(404).json({ message: "No contacts found" });
//     }

//     // Decrypt before returning
//     const results = contacts.map((c) => ({
//       id: c._id,
//       name: decryptRandom(c.name),
//       phone: decryptRandom(c.phone),
//       email: decryptDeterministic(c.email),
//     }));

//     res.status(200).json({ count: results.length, results });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };
import Contact from "../models/contact.js";
import ContactSearch from "../models/contactSearch.js";
import { encrypt, decrypt } from "../utils/encryption.js";
import { buildIndex, buildSearchHashes } from "../utils/blindIndex.js";

export const createContact = async (req, res) => {
  try {
    const { name, business_name, address, city, phone, email } = req.body;

    const contact = await Contact.create({
      name: encrypt(name),
      business_name: encrypt(business_name),
      address: encrypt(address),
      city: encrypt(city),
      phone: encrypt(phone),
      email: encrypt(email)
    });

    await ContactSearch.create({
      contact_id: contact._id,
      name_index: buildIndex(name),
      business_name_index: buildIndex(business_name),
      address_index: buildIndex(address),
      city_index: buildIndex(city),
      email_index:buildIndex(email),
      phone_index:buildIndex(phone)
    });

    res.status(201).json({ message: "Contact created" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// controllers/contact.controller.js



// 👇 ADD IT HERE
// export const searchGlobal = async (req, res) => {
//   try {
//     const { q, page = 1 } = req.query;

//     if (!q || q.length < 4) {
//       return res.status(400).json({ message: "Min 4 chars required" });
//     }

//     const hashes = buildSearchHashes(q);

//     const limit = 20;
//     const skip = (page - 1) * limit;

//     const results = await ContactSearch.aggregate([
//       {
//         $match: {
//           $or: [
//             { name_index: { $in: hashes } },
//             { business_name_index: { $in: hashes } },
//             { address_index: { $in: hashes } },
//             { city_index: { $in: hashes } }
//           ]
//         }
//       },
//       {
//         $addFields: {
//           score: {
//             $add: [
//               { $size: { $setIntersection: ["$name_index", hashes] } },
//               { $size: { $setIntersection: ["$business_name_index", hashes] } },
//               { $size: { $setIntersection: ["$address_index", hashes] } },
//               { $size: { $setIntersection: ["$city_index", hashes] } }
//             ]
//           }
//         }
//       },
//       { $sort: { score: -1 } },
//       { $skip: skip },
//       { $limit: limit }
//     ]);

//     const ids = results.map(r => r.contact_id);

//     const contacts = await Contact.find({ _id: { $in: ids } });

//     const decrypted = contacts.map(c => ({
//       id: c._id,
//       name: decrypt(c.name),
//       business_name: decrypt(c.business_name),
//       address: decrypt(c.address),
//       city: decrypt(c.city),
//       phone: decrypt(c.phone),
//       email: decrypt(c.email)
//     }));

//     res.json(decrypted);

//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// }; 
export const searchGlobal = async (req, res) => {
  try {
    const { q, page = 1 } = req.query;

    if (!q || q.length < 4)
      return res.status(400).json({ message: "Min 4 chars required" });

    const hashes = buildIndex(q);

    const limit = 20;
    const skip = (page - 1) * limit;

    const results = await ContactSearch.aggregate([
      {
        $match: {
          global_index: { $in: hashes }
        }
      },
      {
        $addFields: {
          score: {
            $size: {
              $setIntersection: ["$global_index", hashes]
            }
          }
        }
      },
      { $sort: { score: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]);

    const ids = results.map(r => r.contact_id);

    const contacts = await Contact.find({ _id: { $in: ids } });

    const decrypted = contacts.map(c => ({
      id: c._id,
      name: decrypt(c.name),
      business_name: decrypt(c.business_name),
      address: decrypt(c.address),
      city: decrypt(c.city),
      phone: decrypt(c.phone),
      email: decrypt(c.email)
    }));

    res.json(decrypted);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};