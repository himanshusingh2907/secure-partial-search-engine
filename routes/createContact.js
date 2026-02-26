
import express from "express";
import { createContact, searchGlobal } from "../controllers/contact.controller.js";

const router = express.Router();

router.post("/", createContact);
router.get("/search", searchGlobal);

export default router;
