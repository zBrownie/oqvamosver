import { getUserFromRequest } from "@/src/lib/auth";
import { dbConnect } from "@/src/lib/mongodb";
import User from "@/src/mongodb/models/User.model";
import { NextResponse } from "next/server";

export async function GET() {
  const payload = await getUserFromRequest();
  if (!payload)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  await dbConnect();
  const user = await User.findById(payload.userId).lean();
  if (!user)
    return NextResponse.json(
      { error: "Usuário não encontrado" },
      { status: 404 },
    );

  const { password: _pw, ...safe } = user as any;
  return NextResponse.json({ user: safe });
}
