import { Router } from "express";
import { auth, isInstructor, IsAdmin } from "../Middleware/Middlewares";

import { createcategory, showAllcategory, categoryPageDetails } from "../controllers/categoryHandeler";
import { createCourse, getAllCources, getCourseDetails }         from "../controllers/CoursesHandeler";
import { createSection, updateSection, sectionDelete }           from "../controllers/SectionHandeler";
import { createSubSection, SubsectionUpdate, SubsectionDelete }  from "../controllers/SubSectionHandeler";
import { createRating, getAllRatings, averageRating }             from "../controllers/RatingAndReviewHandeler";

const router = Router();

// ── Category ──────────────────────────────────────────────────────
router.post("/category/create",       auth, IsAdmin,      createcategory);
router.get("/category/all",                               showAllcategory);
router.get("/category/:id",                               categoryPageDetails);

// ── Courses ───────────────────────────────────────────────────────
router.post("/create",                auth, isInstructor, createCourse);
router.get("/getAllCourses",                               getAllCources);
router.get("/getCourseDetails",                           getCourseDetails);

// ── Sections ──────────────────────────────────────────────────────
router.post("/section/create",        auth, isInstructor, createSection);
router.put("/section/update/:id",     auth, isInstructor, updateSection);
router.delete("/section/delete/:id",  auth, isInstructor, sectionDelete);

// ── SubSections ───────────────────────────────────────────────────
router.post("/subsection/create",       auth, isInstructor, createSubSection);
router.put("/subsection/update/:id",    auth, isInstructor, SubsectionUpdate);
router.delete("/subsection/delete/:id", auth, isInstructor, SubsectionDelete);

// ── Ratings ───────────────────────────────────────────────────────
router.post("/rating/create",   auth,  createRating);
router.get("/rating/all",              getAllRatings);
router.get("/rating/avg/:courseId",    averageRating);

export default router;
