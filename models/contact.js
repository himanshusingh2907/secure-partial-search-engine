
import mongoose from "mongoose";

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  business_name: { type: String },
  address: { type: String },
  city: { type: String },
  phone: { type: String, required: true },
  email: { type: String, required: true }
});

export default mongoose.model("Contact", contactSchema);
