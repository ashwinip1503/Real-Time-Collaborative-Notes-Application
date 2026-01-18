import express from "express";
import {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
  addCollaborator,
} from "../controllers/note.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { canEditNote } from "../middlewares/permission.middleware.js";
import {
  generatePublicLink,
  getPublicNote,
} from "../controllers/note.controller.js";

const router = express.Router();

router.use(protect);

router.post("/", createNote);
router.get("/", getNotes);

router.put("/:id", canEditNote, updateNote);
router.delete("/:id", deleteNote);

router.post("/:id/collaborators", addCollaborator);


router.get("/public/:token", getPublicNote);
router.post("/:id/share", generatePublicLink);


export default router;
