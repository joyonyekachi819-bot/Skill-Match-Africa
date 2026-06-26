import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import skillsRouter from "./skills";
import jobsRouter from "./jobs";
import applicationsRouter from "./applications";
import portfolioRouter from "./portfolio";
import messagesRouter from "./messages";
import reviewsRouter from "./reviews";
import coursesRouter from "./courses";
import notificationsRouter from "./notifications";
import badgesRouter from "./badges";
import roadmapRouter from "./roadmap";
import aiRouter from "./ai";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(skillsRouter);
router.use(jobsRouter);
router.use(applicationsRouter);
router.use(portfolioRouter);
router.use(messagesRouter);
router.use(reviewsRouter);
router.use(coursesRouter);
router.use(notificationsRouter);
router.use(badgesRouter);
router.use(roadmapRouter);
router.use(aiRouter);
router.use(dashboardRouter);

export default router;
