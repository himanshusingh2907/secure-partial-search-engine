
import "./config/env.js";
import connectDb from "./config/db.js";

import Contact from "./models/contact.js";
import ContactSearch from "./models/contactSearch.js";

import { encrypt } from "./utils/encryption.js";
import { buildIndex } from "./utils/blindIndex.js";

import { faker } from "@faker-js/faker";

const TOTAL = 100000; // increase later to 1M
const BATCH_SIZE = 1000;

const seed = async () => {
  try {
    await connectDb();

    console.log("Clearing collections...");
    await Contact.deleteMany();
    await ContactSearch.deleteMany();

    let contactBatch = [];
    let searchBatch = [];

    console.log("Seeding started...");

    for (let i = 1; i <= TOTAL; i++) {

      const name = faker.person.fullName();
      const business_name = faker.company.name();
      const address = faker.location.streetAddress();
      const city = faker.location.city();
      const phone = faker.phone.number("9#########");
      const email = faker.internet.email();

      contactBatch.push({
        name: encrypt(name),
        business_name: encrypt(business_name),
        address: encrypt(address),
        city: encrypt(city),
        phone: encrypt(phone),
        email: encrypt(email)
      });

      if (contactBatch.length === BATCH_SIZE || i === TOTAL) {

        const inserted = await Contact.insertMany(contactBatch);

        inserted.forEach((doc, index) => {
          const original = contactBatch[index];

          const globalIndex = [
            ...buildIndex(faker.helpers.arrayElement([name])),
          ];

          // Instead of rebuilding randomly again, use original plaintext:
          const globalIndexCombined = [
            ...buildIndex(name),
            ...buildIndex(business_name),
            ...buildIndex(city)
          ];

          searchBatch.push({
            contact_id: doc._id,
            global_index: globalIndexCombined
          });
        });

        await ContactSearch.insertMany(searchBatch);

        console.log(`Inserted ${i}/${TOTAL}`);

        contactBatch = [];
        searchBatch = [];
      }
    }

    console.log("Seeding completed successfully");
    process.exit(0);

  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
};

seed();
