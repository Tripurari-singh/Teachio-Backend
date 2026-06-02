import { Request, Response } from "express";
import { SectionModel }    from "../models/Section";
import { SubSectionModel } from "../models/SubSection";
import { uploadImageToCloudinary } from "../utils/ImageUploader";
import z from "zod";

export const createSubSection = async (req: Request, res: Response) => {
  try {
    const r = req as any;
    const { sectionId, title, timeDuration, description } = z.object({
      sectionId:    z.string(),
      title:        z.string(),
      timeDuration: z.string(),
      description:  z.string(),
    }).parse(r.body);

    if (!r.files?.videoFile) {
      return res.status(400).json({ success: false, message: "Video file required" });
    }

    const videoFile = Array.isArray(r.files.videoFile)
      ? r.files.videoFile[0] : r.files.videoFile;

    const upload = await uploadImageToCloudinary(
      videoFile, process.env.FOLDER_NAME ?? "teachio"
    );

    const subSection = await SubSectionModel.create({
      title, description, timeDuration, videoUrl: upload.secure_url,
    });

    const updatedSection = await SectionModel.findByIdAndUpdate(
      sectionId,
      { $push: { subsection: subSection._id } },
      { new: true }
    ).populate("subsection");

    return res.status(201).json({ success: true, data: updatedSection });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to create subsection" });
  }
};

export const SubsectionUpdate = async (req: Request, res: Response) => {
  try {
    const { subsectionId, title, description, timeDuration } = z.object({
      subsectionId: z.string(),
      title:        z.string(),
      timeDuration: z.string(),
      description:  z.string(),
    }).parse(req.body);

    const updated = await SubSectionModel.findByIdAndUpdate(
      subsectionId, { title, description, timeDuration }, { new: true }
    );

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to update subsection" });
  }
};

export const SubsectionDelete = async (req: Request, res: Response) => {
  try {
    const { subsectionId } = req.body;
    await SubSectionModel.findByIdAndDelete(subsectionId);
    return res.status(200).json({ success: true, message: "Subsection deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to delete subsection" });
  }
};
