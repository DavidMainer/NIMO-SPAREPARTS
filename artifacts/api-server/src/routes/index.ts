import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productsRouter from "./products";
import ordersRouter from "./orders";
import adminRouter from "./admin";
import settingsRouter from "./settings";
import messagesRouter from "./messages";
import analyticsRouter from "./analytics";
import { tryAuth } from "../lib/auth";

const router: IRouter = Router();

router.use(tryAuth);

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(messagesRouter);
router.use(settingsRouter);
router.use(analyticsRouter);
router.use(adminRouter);

export default router;
