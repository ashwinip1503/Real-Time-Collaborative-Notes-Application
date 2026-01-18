import prisma from "../config/db.js";
import crypto from "crypto";

// ==========================
// CREATE NOTE
// ==========================
export const createNote = async (req, res) => {
  try {
    const note = await prisma.note.create({
      data: {
        title: req.body.title,
        content: req.body.content,
        ownerId: req.user.id,
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        action: "NOTE_CREATED",
        userId: req.user.id,
        noteId: note.id,
      },
    });

    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ==========================
// GET NOTES (owned + shared)
// ==========================
export const getNotes = async (req, res) => {
  try {
    const notes = await prisma.note.findMany({
      where: {
        OR: [
          { ownerId: req.user.id },
          { collaborators: { some: { userId: req.user.id } } },
        ],
      },
    });

    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ==========================
// UPDATE NOTE
// ==========================
export const updateNote = async (req, res) => {
  try {
    const note = await prisma.note.update({
      where: { id: req.params.id },
      data: {
        title: req.body.title,
        content: req.body.content,
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        action: "NOTE_UPDATED",
        userId: req.user.id,
        noteId: note.id,
      },
    });

    res.json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ==========================
// DELETE NOTE (owner only)
// ==========================
export const deleteNote = async (req, res) => {
  try {
    const note = await prisma.note.findUnique({
      where: { id: req.params.id },
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.ownerId !== req.user.id) {
      return res.status(403).json({ message: "Only owner can delete note" });
    }

    await prisma.note.delete({ where: { id: req.params.id } });

    // Log activity
    await prisma.activityLog.create({
      data: {
        action: "NOTE_DELETED",
        userId: req.user.id,
        noteId: note.id,
      },
    });

    res.json({ message: "Note deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ==========================
// ADD COLLABORATOR
// ==========================
export const addCollaborator = async (req, res) => {
  try {
    const { userId, permission } = req.body;
    const noteId = req.params.id;

    const note = await prisma.note.findUnique({ where: { id: noteId } });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.ownerId !== req.user.id) {
      return res.status(403).json({ message: "Only owner can add collaborators" });
    }

    const collaborator = await prisma.collaborator.create({
      data: { noteId, userId, permission },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        action: "NOTE_SHARED",
        userId: req.user.id,
        noteId,
      },
    });

    res.json(collaborator);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ==========================
// GENERATE PUBLIC LINK
// ==========================
export const generatePublicLink = async (req, res) => {
  try {
    const noteId = req.params.id;

    const note = await prisma.note.findUnique({ where: { id: noteId } });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.ownerId !== req.user.id) {
      return res.status(403).json({ message: "Only owner can share note" });
    }

    const token = crypto.randomUUID();

    await prisma.note.update({
      where: { id: noteId },
      data: { isPublic: true, publicToken: token },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        action: "NOTE_SHARED_PUBLIC",
        userId: req.user.id,
        noteId,
      },
    });

    res.json({ publicUrl: `${process.env.FRONTEND_URL}/share/${token}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ==========================
// GET PUBLIC NOTE
// ==========================
export const getPublicNote = async (req, res) => {
  try {
    const token = req.params.token;

    const note = await prisma.note.findFirst({
      where: { publicToken: token, isPublic: true },
      select: { title: true, content: true, updatedAt: true },
    });

    if (!note) {
      return res.status(404).json({ message: "Invalid or expired link" });
    }

    res.json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
