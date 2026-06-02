import { Request, Response } from "express";

export const sendOTP = async (_req: Request, res: Response) => {
  return res.status(410).json({ success: false, message: "OTP feature removed" });
};
