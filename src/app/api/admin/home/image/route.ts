import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { checkFile, saveFile } from "@/lib/uploads";

// Super Admin only: uploads one home page photo and returns its path (shown through /api/uploads/<path>).
export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (me.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a photo." }, { status: 400 });
  const bad = checkFile(file, "image");
  if (bad) return NextResponse.json({ error: bad }, { status: 400 });
  return NextResponse.json({ path: await saveFile(file, "images/home", "image") });
}
