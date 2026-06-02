import { UserModel }    from "../models/User";
import { ProfileModel } from "../models/Profile";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt    from "jsonwebtoken";
import z      from "zod";
import dotenv from "dotenv";
dotenv.config();

export const Signup = async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      firstName:       z.string().min(2).max(30),
      lastName:        z.string().min(2).max(30),
      email:           z.string().email(),
      password:        z.string().min(6).max(30),
      confirmPassword: z.string().min(6).max(30),
      accountType:     z.enum(["Student", "Instructor"]),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Validation failed", errors: parsed.error.issues });
    }

    const { firstName, lastName, email, password, confirmPassword, accountType } = parsed.data;

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match" });
    }

    const exists = await UserModel.findOne({ email });
    if (exists) {
      return res.status(409).json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const profile = await ProfileModel.create({
      gender: null, dateOfBirth: null, about: null, contactNumber: null,
    });

    const user = await UserModel.create({
      FirstName:        firstName,
      LastName:         lastName,
      email,
      password:         hashedPassword,
      accountType,
      additionalDetals: profile._id,
      image: `https://api.dicebear.com/9.x/initials/svg?seed=${firstName}%20${lastName}`,
    });

    const token = jwt.sign(
      { email: user.email, id: user._id, accountType: user.accountType },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        _id:         user._id,
        firstName:   user.FirstName,
        lastName:    user.LastName,
        email:       user.email,
        accountType: user.accountType,
        image:       user.image,
      },
    });
  } catch (error: any) {
    console.error("Signup error:", error.message);
    return res.status(500).json({ success: false, message: "Signup failed" });
  }
};
