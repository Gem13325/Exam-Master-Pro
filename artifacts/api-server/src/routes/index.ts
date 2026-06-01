import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import classesRouter from "./classes";
import subjectsRouter from "./subjects";
import examsRouter from "./exams";
import questionsRouter from "./questions";
import assignmentsRouter from "./assignments";
import attemptsRouter from "./attempts";
import resultsRouter from "./results";
import leaderboardRouter from "./leaderboard";
import attendanceRouter from "./attendance";
import notificationsRouter from "./notifications";
import auditRouter from "./audit";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(classesRouter);
router.use(subjectsRouter);
router.use(examsRouter);
router.use(questionsRouter);
router.use(assignmentsRouter);
router.use(attemptsRouter);
router.use(resultsRouter);
router.use(leaderboardRouter);
router.use(attendanceRouter);
router.use(notificationsRouter);
router.use(auditRouter);
router.use(analyticsRouter);

export default router;
