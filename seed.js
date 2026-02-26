 
// import "./config/env.js";
// import connectDb from "./config/db.js";

// import Contact from "./models/contact.js";
// import ContactSearch from "./models/contactSearch.js";

// import { encrypt } from "./utils/encryption.js";
// import { buildIndex } from "./utils/blindIndex.js";

// const TOTAL =100000;
// const BATCH_SIZE = 1000;

// const seed = async () => {
//   try {
//     await connectDb();

//     await Contact.deleteMany();
//     await ContactSearch.deleteMany();

//     let contactBatch = [];
//     let searchBatch = [];

//     for (let i = 1; i <= TOTAL; i++) {
//       const name = i % 2 === 0 ? `himanshu${i}` : `users${i}`;
//       const business_name = `company${i}`;
//       const address = `sector ${i}`;
//       const city = i % 2 === 0 ? "Noida" : "Delhi";

//       const phone = `900000${i}`;
//       const email = `user${i}@gmail.com`;

//       contactBatch.push({
//         name: encrypt(name),
//         business_name: encrypt(business_name),
//         address: encrypt(address),
//         city: encrypt(city),
//         phone: encrypt(phone),
//         email: encrypt(email)
//       });

//       if (contactBatch.length === BATCH_SIZE || i === TOTAL) {
//         const inserted = await Contact.insertMany(contactBatch);

//         inserted.forEach((doc, index) => {
//           const actualIndex = i - contactBatch.length + index + 1;

//           const originalName =
//             actualIndex % 2 === 0
//               ? `himanshu${actualIndex}`
//               : `users${actualIndex}`;

//           const originalBusiness = `company${actualIndex}`;
//           const originalAddress = `sector ${actualIndex}`;
//           const originalCity =
//             actualIndex % 2 === 0 ? "Noida" : "Delhi";

//           // 🔥 MERGED GLOBAL INDEX
//           const globalIndex = [
//             ...buildIndex(originalName),
//             ...buildIndex(originalBusiness),
//             ...buildIndex(originalAddress),
//             ...buildIndex(originalCity)
//           ];

//           searchBatch.push({
//             contact_id: doc._id,
//             global_index: globalIndex
//           });
//         });

//         await ContactSearch.insertMany(searchBatch);

//         console.log(`Inserted ${i}/${TOTAL}`);

//         contactBatch = [];
//         searchBatch = [];
//       }
//     }

//     console.log("✅ Seeding completed");
//     process.exit(0);

//   } catch (err) {
//     console.error(err);
//     process.exit(1);
//   }
// };

// seed();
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

      // 🔥 Generate Random Data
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