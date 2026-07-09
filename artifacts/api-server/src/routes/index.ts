import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import resourcesRouter from "./resources";
import eventsRouter from "./events";
import donationsRouter from "./donations";
import testimonialsRouter from "./testimonials";
import contactRouter from "./contact";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(resourcesRouter);
router.use(eventsRouter);
router.use(donationsRouter);
router.use(testimonialsRouter);
router.use(contactRouter);
router.use(adminRouter);

export default router;
