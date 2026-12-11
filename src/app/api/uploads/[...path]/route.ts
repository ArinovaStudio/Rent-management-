import path from "path";
import { readFile } from "fs/promises";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { canEditProperty } from "@/lib/permissions";
import { UPLOAD_ROOT, MIME_BY_EXT } from "@/lib/uploads";

// Serves files from /uploads.
//   images/<file>             -> public (property photos shown on the website)
//   docs/<propertyId>/<file>  -> only the property's owner or a Super Admin
export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const abs = path.resolve(UPLOAD_ROOT, ...segments);
  
  if (!abs.startsWith(UPLOAD_ROOT + path.sep)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const contentType = MIME_BY_EXT[path.extname(abs).toLowerCase()];
  if (!contentType) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const isPublic = segments[0] === "images" || segments[0] === "videos" || segments[0] === "rooms";
  if (!isPublic) {
    const me = await getCurrentUser();
    if (!me) {
      // Access token probably expired: refresh, then come back to this file.
      const url = new URL("/api/auth/refresh", req.url);
      url.searchParams.set("next", req.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
    const property = await prisma.property.findUnique({
      where: { id: segments[1] ?? "" },
      select: { id: true, ownerId: true },
    });
    if (!property || !canEditProperty(me, property)) {
      return NextResponse.json({ error: "Not allowed." }, { status: 403 });
    }
  }

  try {
    const file = await readFile(abs);
    const headers = {
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": isPublic ? "public, max-age=86400" : "private, max-age=300",
      "Accept-Ranges": "bytes",
    };
    // Browsers ask for a video in pieces ("Range: bytes=0-"). Without a 206 answer, seeking fails and Safari will not play it.
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
    if (range && (range[1] || range[2])) {
      const size = file.length;
      const start = range[1] ? Number(range[1]) : Math.max(size - Number(range[2]), 0); // "-N" means the last N bytes
      const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start > end || start >= size) {
        return new NextResponse(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${size}` } });
      }
      return new NextResponse(new Uint8Array(file.subarray(start, end + 1)), {
        status: 206,
        headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
      });
    }
    return new NextResponse(new Uint8Array(file), { headers });
  } catch {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
}
