import { Request, Response } from "express";
import { CourseModel }   from "../models/Course";
import { SectionModel }  from "../models/Section";
import z from "zod";

export const createSection = async (req: Request, res: Response) => {
  try {
    const { sectionName, courseId } = z.object({
      sectionName: z.string(),
      courseId:    z.string(),
    }).parse(req.body);

    const section = await SectionModel.create({ sectionName });

    const updatedCourse = await CourseModel.findByIdAndUpdate(
      courseId,
      { $push: { courseContent: section._id } },
      { new: true }
    ).populate("courseContent");

    return res.status(201).json({ success: true, data: updatedCourse });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to create section" });
  }
};

export const updateSection = async (req: Request, res: Response) => {
  try {
    const { sectionName, sectionId } = z.object({
      sectionName: z.string(),
      sectionId:   z.string(),
    }).parse(req.body);

    const updated = await SectionModel.findByIdAndUpdate(
      sectionId, { sectionName }, { new: true }
    );

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to update section" });
  }
};

export const sectionDelete = async (req: Request, res: Response) => {
  try {
    const { sectionId } = req.params;
    await SectionModel.findByIdAndDelete(sectionId);
    return res.status(200).json({ success: true, message: "Section deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to delete section" });
  }
};
