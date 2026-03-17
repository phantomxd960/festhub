import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import collegesRouter from "./colleges";
import usersRouter from "./users";
import eventsRouter from "./events";
import registrationsRouter from "./registrations";
import superadminRouter from "./superadmin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(collegesRouter);
router.use(usersRouter);
router.use(eventsRouter);
router.use(registrationsRouter);
router.use(superadminRouter);

export default router;
