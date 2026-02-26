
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
