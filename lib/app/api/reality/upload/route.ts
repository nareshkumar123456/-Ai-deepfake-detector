import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.RD_API_KEY || "rd_684bb2efc2c5aa8e_3785b37a039a98d48922f7643e9acb9e";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    // Step 1: Request signed URL from Reality Defender
    const presignedRes = await fetch("https://api.prd.realitydefender.xyz/api/files/aws-presigned", {
      method: "POST",
      headers: {
        "X-API-KEY": API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fileName: file.name }),
    });

    if (!presignedRes.ok) throw new Error("Failed to get signed URL");

    const presignedData = await presignedRes.json();
    const { signedUrl, requestId } = presignedData;

    // Step 2: Upload file to the signed URL
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const uploadRes = await fetch(signedUrl, {
      method: "PUT",
      body: fileBuffer,
    });

    if (!uploadRes.ok) throw new Error("File upload failed");

    // Return the requestId to the frontend
    return NextResponse.json({ requestId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
