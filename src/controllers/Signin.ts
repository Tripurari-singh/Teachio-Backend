import { UserModel } from "../models/User";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt    from "jsonwebtoken";
import z      from "zod";
import dotenv from "dotenv";
dotenv.config();

const SigninSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(6),
});

export const SignIn = async (req: Request, res: Response) => {
  try {
    const { email, password } = SigninSchema.parse(req.body);

    const user = await UserModel.findOne({ email }).populate("additionalDetals");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { email: user.email, id: user._id, accountType: user.accountType },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      expires:  new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      httpOnly: true,
    });

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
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
    console.error(error);
    return res.status(500).json({ success: false, message: "Login failed" });
  }
};
