import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

export const getTasks = async (req: AuthRequest, res: Response) => {
  const { page = 1, limit = 10, search = "", status } = req.query;

  const tasks = await prisma.task.findMany({
    where: {
      userId: req.userId,
      title: { contains: String(search) },
      ...(status !== undefined && {
        completed: status === "true",
      }),
    },
    skip: (Number(page) - 1) * Number(limit),
    take: Number(limit),
  });

  res.json(tasks);
};

export const createTask = async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.create({
    data: {
      title: req.body.title,
      userId: req.userId!,
    },
  });

  res.json(task);
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.update({
    where: { id: req.params.id },
    data: req.body,
  });

  res.json(task);
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  await prisma.task.delete({
    where: { id: req.params.id },
  });

  res.json({ message: "Deleted" });
};

export const toggleTask = async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.findUnique({
    where: { id: req.params.id },
  });

  const updated = await prisma.task.update({
    where: { id: req.params.id },
    data: { completed: !task?.completed },
  });

  res.json(updated);
};