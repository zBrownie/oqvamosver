import { getUserFromRequest } from "@/src/lib/auth";
import { dbConnect } from "@/src/lib/mongodb";
import Group from "@/src/mongodb/models/Group.model";
import { NextRequest, NextResponse } from "next/server";

// POST /api/groups/[id]/titles/[titleId]/progress
export async function POST(
  req: NextRequest,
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
  if (title.type !== "series")
    return NextResponse.json(
      { error: "Progresso só disponível para séries" },
      { status: 400 },
    );

  const { season, episode } = await req.json();
  if (!season || !episode)
    return NextResponse.json(
      { error: "Temporada e episódio são obrigatórios" },
      { status: 400 },
    );

  const existingIdx = title.episodeProgress.findIndex(
    (p) => String(p.userId) === user.userId,
  );
  if (existingIdx >= 0) {
    title.episodeProgress[existingIdx].season = Number(season);
    title.episodeProgress[existingIdx].episode = Number(episode);
  } else {
    title.episodeProgress.push({
      userId: user.userId as any,
      season: Number(season),
      episode: Number(episode),
    });
  }

  await group.save();

  const populated = await Group.findById(group._id)
    .populate("members", "name email _id")
    .lean();

  return NextResponse.json({ group: populated });
}
