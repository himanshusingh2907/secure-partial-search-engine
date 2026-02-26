// import mongoose from "mongoose";

// const contactSearchSchema = new mongoose.Schema({
//   contact_id: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Contact",
//     index: true
//   },

//   name_index: { type: [Buffer], index: true },
//   business_name_index: { type: [Buffer], index: true },
//   address_index: { type: [Buffer], index: true },
//   city_index: { type: [Buffer], index: true }
// });

// export default mongoose.model("ContactSearch", contactSearchSchema);
import mongoose from "mongoose";

const contactSearchSchema = new mongoose.Schema(
  {
    contact_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contact",
      required: true,
      index: true
    },

    // SINGLE GLOBAL INDEX ARRAY
    global_index: {
      type: [Buffer],
      default: []
    }
  },
  { timestamps: true }
);

// Single multikey index
contactSearchSchema.index({ global_index: 1 });

export default mongoose.model("ContactSearch", contactSearchSchema);