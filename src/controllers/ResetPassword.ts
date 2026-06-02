import { Request, Response } from "express";

export const resetPasswordToken = async (_req: Request, res: Response) => {
  return res.status(410).json({ success: false, message: "Feature removed" });
};

export const resetPassword = async (_req: Request, res: Response) => {
  return res.status(410).json({ success: false, message: "Feature removed" });
};
