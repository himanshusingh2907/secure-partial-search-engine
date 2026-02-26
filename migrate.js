
// import "./config/env.js";
// import connectDb from "./config/db.js";

// import Contact from "./models/contact.js";
// import ContactSearch from "./models/contactSearch.js";

// import { decrypt } from "./utils/encryption.js";
// import { buildIndex } from "./utils/blindIndex.js";

// const BATCH_SIZE = 500;

// const migrate = async () => {
//   try {
//     await connectDb();

//     console.log("🚀 Migration started...\n");

//     const total = await Contact.countDocuments();
//     console.log(`📊 Total contacts: ${total}`);

//     let processed = 0;
//     let bulkOps = [];

//     const cursor = Contact.find().cursor();

//     for await (const doc of cursor) {
//       try {
//         const plainName = decrypt(doc.name);
//         const plainBusiness = doc.business_name
//           ? decrypt(doc.business_name)
//           : null;
//         const plainAddress = doc.address
//           ? decrypt(doc.address)
//           : null;
//         const plainCity = doc.city
//           ? decrypt(doc.city)
//           : null;

//         bulkOps.push({
//           insertOne: {
//             document: {
//               contact_id: doc._id,
//               name_index: buildIndex(plainName),
//               business_name_index: buildIndex(plainBusiness),
//               address_index: buildIndex(plainAddress),
//               city_index: buildIndex(plainCity)
//             }
//           }
//         });

//         processed++;

//         if (bulkOps.length === BATCH_SIZE) {
//           await ContactSearch.bulkWrite(bulkOps);
//           console.log(`⏳ ${processed}/${total} indexed`);
//           bulkOps = [];
//         }

//       } catch (err) {
//         console.warn(`⚠ Failed for ${doc._id}: ${err.message}`);
//       }
//     }

//     if (bulkOps.length > 0) {
//       await ContactSearch.bulkWrite(bulkOps);
//     }

//     console.log("\n✅ Migration completed successfully");
//     process.exit(0);

//   } catch (err) {
//     console.error("❌ Migration failed:", err);
//     process.exit(1);
//   }
// };

// migrate();