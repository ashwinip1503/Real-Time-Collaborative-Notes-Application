import prisma from "../config/db.js";

export const getActivityLogs = async (req, res) => {
  const logs = await prisma.activityLog.findMany({
    where: { userId: req.user.id },
    include: {
      note: { select: { title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json(logs);
};
