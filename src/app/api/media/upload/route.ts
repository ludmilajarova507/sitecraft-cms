import { NextResponse } from "next/server";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  saveUploadedImage,
} from "@/lib/media-storage";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data payload" },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Missing image file field ('file')" },
      { status: 400 }
    );
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        error: `Unsupported file type: ${file.type || "unknown"}. Allowed: PNG, JPG, WEBP, AVIF, GIF.`,
      },
      { status: 400 }
    );
  }

  if (file.size <= 0) {
    return NextResponse.json({ error: "Uploaded file is empty" }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "File exceeds maximum allowed size of 10 MB" },
      { status: 413 }
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const asset = await saveUploadedImage(buffer, file.name);
    return NextResponse.json({ asset }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to process and convert image to WebP" },
      { status: 500 }
    );
  }
}
