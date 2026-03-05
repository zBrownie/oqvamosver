import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/src/lib/mongodb";
import User from "@/src/mongodb/models/User.model";
import { signToken } from "@/src/lib/auth";

export async function POST(req: NextRequest) {
  await dbConnect();

  const { email, password } = await req.json();

  if (!email || !password)
    return NextResponse.json(
      { error: "E-mail e senha são obrigatórios" },
      { status: 400 },
    );

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password",
  );
  if (!user)
    return NextResponse.json(
      { error: "E-mail ou senha incorretos" },
      { status: 401 },
    );

  const valid = await bcrypt.compare(password, user.password);
  if (!valid)
    return NextResponse.json(
      { error: "E-mail ou senha incorretos" },
      { status: 401 },
    );

  const token = signToken({
    userId: String(user._id),
    name: user.name,
    email: user.email,
  });

  const res = NextResponse.json({
    user: { _id: user._id, name: user.name, email: user.email },
    message: "Login realizado com sucesso",
  });

  // HttpOnly cookie — JS cannot read it (XSS protection)
  res.cookies.set("wt_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return res;
}
