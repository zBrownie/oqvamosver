import { getUserFromRequest } from "@/src/lib/auth";
import { dbConnect } from "@/src/lib/mongodb";
import Group from "@/src/mongodb/models/Group.model";
import { NextRequest, NextResponse } from "next/server";

// POST /api/groups/[id]/titles
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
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

  const { title, type, genre, year, totalEpisodes, totalSeasons } =
    await req.json();
  if (!title?.trim() || !type)
    return NextResponse.json(
      { error: "Título e tipo são obrigatórios" },
      { status: 400 },
    );

  const newTitle: any = {
    type,
    title: title.trim(),
    genre: genre?.trim() || undefined,
    year: year ? Number(year) : undefined,
    watchedBy: [],
    episodeProgress: [],
  };

  if (type === "series") {
    newTitle.totalEpisodes = totalEpisodes ? Number(totalEpisodes) : 10;
    newTitle.totalSeasons = totalSeasons ? Number(totalSeasons) : 1;
  }

  group.titles.push(newTitle);
  await group.save();

  const populated = await Group.findById(group._id)
    .populate("members", "name email _id")
    .lean();

  return NextResponse.json({ group: populated }, { status: 201 });
}
