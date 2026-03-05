import { getUserFromRequest } from "@/src/lib/auth";
import { dbConnect } from "@/src/lib/mongodb";
import Group from "@/src/mongodb/models/Group.model";
import { NextRequest, NextResponse } from "next/server";

// GET /api/groups/[id]
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const user = await getUserFromRequest();
  if (!user)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  await dbConnect();

  const group = await Group.findOne({ _id: params.id, members: user.userId })
    .populate("members", "name email _id")
    .lean();

  if (!group)
    return NextResponse.json(
      { error: "Grupo não encontrado" },
      { status: 404 },
    );

  return NextResponse.json({ group });
}

// DELETE /api/groups/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const user = await getUserFromRequest();
  if (!user)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  await dbConnect();

  const group = await Group.findOne({ _id: params.id, owner: user.userId });
  if (!group)
    return NextResponse.json(
      { error: "Grupo não encontrado ou sem permissão" },
      { status: 404 },
    );

  await group.deleteOne();
  return NextResponse.json({ message: "Grupo removido" });
}
