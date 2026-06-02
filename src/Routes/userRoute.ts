import { Router } from "express";
import { Signup }  from "../controllers/Signup";
import { SignIn }  from "../controllers/Signin";
import { auth }    from "../Middleware/Middlewares";

const router = Router();

router.post("/signup",  Signup);
router.post("/login",   SignIn);

export default router;
