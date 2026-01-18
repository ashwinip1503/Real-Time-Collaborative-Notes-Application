import prisma from "../config/db.js";

export const canEditNote = async (req, res, next) => {
  const noteId = req.params.id;
  const userId = req.user.id;

  const note = await prisma.note.findUnique({
    where: { id: noteId },
    include: { collaborators: true },
  });

  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }

  // Owner can edit
  if (note.ownerId === userId) {
    return next();
  }

  // Check collaborator permission
  const collaborator = note.collaborators.find(
    (c) => c.userId === userId && c.permission === "EDIT"
  );

  if (!collaborator) {
    return res.status(403).json({ message: "Edit access denied" });
  }

  next();
};
