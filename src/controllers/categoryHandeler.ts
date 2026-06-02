import { Request, Response } from "express";
import { categoryModel } from "../models/category";
import z from "zod";

export const createcategory = async (req: Request, res: Response) => {
  try {
    const { name, description } = z.object({
      name:        z.string(),
      description: z.string(),
    }).parse(req.body);

    const category = await categoryModel.create({ name, description });
    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to create category" });
  }
};

export const showAllcategory = async (_req: Request, res: Response) => {
  try {
    const categories = await categoryModel.find({}, { name: true, description: true });
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to fetch categories" });
  }
};

export const categoryPageDetails = async (req: Request, res: Response) => {
  try {
    const categoryId = req.params.id;

    const selected = await categoryModel.findById(categoryId).populate("courses").exec();
    if (!selected) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    const others = await categoryModel.find({ _id: { $ne: categoryId } })
      .populate("courses").exec();

    return res.status(200).json({ success: true, data: { selected, others } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to fetch category details" });
  }
};
