import express from "express"
import isAuth from "../middleware/isAuth.js"
import rateLimit from "../middleware/rateLimit.js"
import { generateNotes } from "../controllers/generate.controller.js"
import { getMyNotes, getSingleNotes } from "../controllers/notes.controller.js";


const notesRouter=express.Router()

notesRouter.post("/generate-notes",isAuth,rateLimit,generateNotes);
notesRouter.get("/getNotes",isAuth,getMyNotes);
notesRouter.get("/:id",isAuth,getSingleNotes)



export default notesRouter