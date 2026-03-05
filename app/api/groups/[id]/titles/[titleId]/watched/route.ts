import { getUserFromRequest } from "@/src/lib/auth";
import { dbConnect } from "@/src/lib/mongodb";
import Group from "@/src/mongodb/models/Group.model";
import { NextRequest, NextResponse } from "next/server";

// POST /api/groups/[id]/titles/[titleId]/watched
export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string; titleId: string } },
) {
  const user = await getUserFromRequest();
  if (!user)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  await dbConnect();

  const group = await Group.findOne({ _id: params.id, members: user.userId });
  if (!group)
    return NextResponse.json(
      { error: "Grupo não encontrado" },
      { status: 404 },
    );

  const title = group.titles.id(params.titleId);
  if (!title)
    return NextResponse.json(
      { error: "Título não encontrado" },
      { status: 404 },
    );

  const existingIdx = title.watchedBy.findIndex(
    (w) => String(w.userId) === user.userId,
  );

  if (existingIdx >= 0) {
    // Toggle off
    title.watchedBy.splice(existingIdx, 1);
  } else {
    // Toggle on
    title.watchedBy.push({ userId: user.userId as any, watchedAt: new Date() });
  }

  await group.save();

  const populated = await Group.findById(group._id)
    .populate("members", "name email _id")
    .lean();

  return NextResponse.json({ group: populated });
}
