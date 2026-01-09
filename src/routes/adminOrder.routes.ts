import { Router } from "express";
import {
  getAllOrders,
  updateOrderStatus,
  searchOrders,
} from "../controllers/adminOrder.controller";
import { isAdmin, isAuth } from "../middlewares/isAuth";

const router = Router();

router.use(isAuth, isAdmin);

router.get("/", getAllOrders);
router.get("/search", searchOrders);
router.patch("/:orderId/status", updateOrderStatus);

export default router;
