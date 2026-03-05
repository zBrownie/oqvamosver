import { getUserFromRequest } from "@/src/lib/auth";
import { dbConnect } from "@/src/lib/mongodb";
import Group from "@/src/mongodb/models/Group.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest();
  if (!user)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  await dbConnect();

  const { inviteCode } = await req.json();
  if (!inviteCode?.trim())
    return NextResponse.json(
      { error: "Código de convite é obrigatório" },
      { status: 400 },
    );

  const group = await Group.findOne({
    inviteCode: inviteCode.trim().toUpperCase(),
  });
  if (!group)
    return NextResponse.json(
      { error: "Código inválido ou expirado" },
      { status: 404 },
    );

  // Already a member
  if (group.members.map(String).includes(user.userId))
    return NextResponse.json(
      { error: "Você já é membro deste grupo" },
      { status: 400 },
    );

  group.members.push(user.userId as any);
  await group.save();

  const populated = await Group.findById(group._id)
    .populate("members", "name email _id")
    .lean();

  return NextResponse.json({ group: populated });
}
