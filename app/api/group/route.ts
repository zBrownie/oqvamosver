import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { dbConnect } from "@/src/lib/mongodb";
import { getUserFromRequest } from "../../../src/lib/auth";
import Group from "@/src/mongodb/models/Group.model";

// GET /api/groups — list groups where user is a member
export async function GET() {
  const user = await getUserFromRequest();
  if (!user)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  await dbConnect();

  const groups = await Group.find({ members: user.userId })
    .populate("members", "name email _id")
    .lean();

  return NextResponse.json({ groups });
}

// POST /api/groups — create a new group
export async function POST(req: NextRequest) {
  const user = await getUserFromRequest();
  if (!user)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  await dbConnect();

  const { name } = await req.json();
  if (!name?.trim())
    return NextResponse.json(
      { error: "Nome do grupo é obrigatório" },
      { status: 400 },
    );

  const group = new Group({
    name: name.trim(),
    owner: user.userId,
    members: [user.userId],
    titles: [],
    inviteCode: nanoid(8).toUpperCase(),
  });
  await group.save();

  const populated = await Group.findById(group._id)
    .populate("members", "name email _id")
    .lean();

  return NextResponse.json({ group: populated }, { status: 201 });
}
