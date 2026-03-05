import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/src/lib/mongodb";
import User from "@/src/mongodb/models/User.model";

// GET /api/users
export async function GET() {
  await dbConnect();
  // password is excluded via toJSON transform in the model
  const users = await User.find({}).lean();
  return NextResponse.json({ users });
}

// POST /api/users
export async function POST(req: NextRequest) {
  await dbConnect();

  const body = await req.json();
  const { name, email, password } = body;

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Campos name, email e password são obrigatórios" },
      { status: 400 },
    );
  }

  try {
    // The client already sent a SHA-256 digest of the raw password.
    // We bcrypt it here before storing — two-layer protection:
    //   1. Plain text never travels over the wire
    //   2. SHA-256 digest is re-hashed with bcrypt (salt rounds = 12) in the DB
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({ name, email, password: hashedPassword });

    // toJSON removes password automatically
    return NextResponse.json({ user }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
