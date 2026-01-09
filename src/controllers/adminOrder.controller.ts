import { Request, Response } from "express";
import prisma from "../utils/prisma";

export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        items: {
          include: {
            menuItem: {
              select: { name: true, image: true },
            },
          },
        },
      },
    });

    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
};
export const updateOrderStatus = async (req: Request, res: Response) => {
  const { orderId } = req.params;
  const { status } = req.body;

  try {
    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    res.json({ success: true, order: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: "Update failed" });
  }
};

export const searchOrders = async (req: Request, res: Response) => {
  const { status, date, customer, item } = req.query;

  const filters: any = {};

  if (status) filters.status = status;

  if (date) {
    filters.createdAt = {
      gte: new Date(`${date}T00:00:00`),
      lte: new Date(`${date}T23:59:59`),
    };
  }

  try {
    const orders = await prisma.order.findMany({
      where: {
        ...filters,
        user: customer
          ? { name: { contains: String(customer), mode: "insensitive" } }
          : undefined,
        items: item
          ? {
              some: {
                menuItem: {
                  name: { contains: String(item), mode: "insensitive" },
                },
              },
            }
          : undefined,
      },
      include: {
        user: true,
        items: { include: { menuItem: true } },
      },
    });

    res.json({ success: true, orders });
  } catch {
    res.status(500).json({ success: false });
  }
};

