// import mongoose from "mongoose"

// const userSchema=new mongoose.Schema({
//   name:{
//     type:String,
//     required:true
//   },
//   phone:{
//     type:String,
//     required:true
//   },
//   email:{
//     type:String,
//     required:true,
//     unique:true
//   }, name_index: {
//     type: [String],
//     default: [],
//     index: true, // important for fast $in queries
//   }
// })


// export default mongoose.model("Contact", userSchema); 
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