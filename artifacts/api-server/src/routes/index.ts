import { Router, type IRouter } from "express";
import healthRouter from "./health";
import openaiRouter from "./openai";
import simulateRouter from "./simulate";
import simulationsRouter from "./simulations";

const router: IRouter = Router();

router.use(healthRouter);
router.use(openaiRouter);
router.use(simulateRouter);
router.use(simulationsRouter);

export default router;
