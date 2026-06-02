import { UserModel }     from "../models/User";
import { categoryModel } from "../models/category";
import { CourseModel }   from "../models/Course";
import { uploadImageToCloudinary } from "../utils/ImageUploader";
import { Request, Response } from "express";
import z from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

export const createCourse = async (req: Request, res: Response) => {
  try {
    const r = req as any;
    const schema = z.object({
      courseName:        z.string(),
      courseDescription: z.string(),
      whatToLearn:       z.string(),
      price:             z.coerce.number(),
      category:          objectIdSchema,
    });

    const { courseName, courseDescription, whatToLearn, price, category } =
      schema.parse(r.body);

    if (!r.files?.thumbnailImage) {
      return res.status(400).json({ success: false, message: "Thumbnail image required" });
    }

    const thumbnailFile = Array.isArray(r.files.thumbnailImage)
      ? r.files.thumbnailImage[0] : r.files.thumbnailImage;

    const instructor = await UserModel.findById(r.user?.id);
    if (!instructor) {
      return res.status(404).json({ success: false, message: "Instructor not found" });
    }

    const categoryExists = await categoryModel.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    const thumbnail = await uploadImageToCloudinary(
      thumbnailFile, process.env.FOLDER_NAME ?? "teachio"
    );

    const course = await CourseModel.create({
      courseName,
      courseDescription,
      instructor:  instructor._id,
      category:    categoryExists._id,
      whatToLearn: whatToLearn.split(",").map((s: string) => s.trim()),
      price,
      thumbnail:   thumbnail.secure_url,
    });

    await UserModel.findByIdAndUpdate(r.user?.id, { $push: { courses: course._id } });
    await categoryModel.findByIdAndUpdate(category, { $push: { courses: course._id } });

    return res.status(201).json({ success: true, message: "Course created", data: course });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Course creation failed" });
  }
};

export const getAllCources = async (_req: Request, res: Response) => {
  try {
    const courses = await CourseModel.find(
      {},
      { courseName: true, courseDescription: true, thumbnail: true,
        price: true, instructor: true, ratingAndReviews: true, studentsEnrolled: true }
    ).populate("instructor", "FirstName LastName email image")
     .populate("category", "name")
     .exec();

    return res.status(200).json({ success: true, data: courses });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to fetch courses" });
  }
};

export const getCourseDetails = async (req: Request, res: Response) => {
  try {
    const courseId = (req.query.courseId as string) || req.body.courseId;
    if (!courseId) {
      return res.status(400).json({ success: false, message: "courseId is required" });
    }

    const course = await CourseModel.findById(courseId)
      .populate({ path: "instructor", populate: { path: "additionalDetals" } })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({ path: "courseContent", populate: { path: "subsection" } })
      .exec();

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    return res.status(200).json({ success: true, data: course });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to fetch course details" });
  }
};
