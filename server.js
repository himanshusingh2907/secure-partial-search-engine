import "./config/env.js";
import express from "express"

import connectDb from "./config/db.js"
import router from "./routes/createContact.js"

const app =express();
app.use(express.json());

connectDb();
app.use("/contacts", router);
app.get('/',(req,res)=>{
  res.send("this is home page");
})

app.listen(3000,()=>{
  console.log("server is running on port :3000");
})

