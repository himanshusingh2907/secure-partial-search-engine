// import express from "express";
// import { createContact, searchContact,searchByName } from "../controllers/contact.controller.js";

// const router = express.Router();

// /**
//  * @route   POST /contacts
//  * @desc    Create encrypted contact
//  */
// router.post("/", createContact);

// /**
//  * @route   GET /contacts/search?name=xyz
//  * @desc    Search encrypted contact
//  */
// router.get("/search", searchContact);
// router.get("/searchName",searchByName)
// export default router; 
import express from "express";
import { createContact, searchGlobal } from "../controllers/contact.controller.js";

const router = express.Router();

router.post("/", createContact);
router.get("/search", searchGlobal);

export default router;