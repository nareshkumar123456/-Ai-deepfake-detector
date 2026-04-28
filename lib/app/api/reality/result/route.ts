import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.RD_API_KEY || "rd_684bb2efc2c5aa8e_3785b37a039a98d48922f7643e9acb9e";

export async function GET(req: NextRequest) {
  try {
    const requestId = req.nextUrl.searchParams.get("requestId");
    if (!requestId) return NextResponse.json({ error: "Missing requestId" }, { status: 400 });

    const res = await fetch(`https://api.prd.realitydefender.xyz/api/media/users/${requestId}`, {
      headers: {
        "X-API-KEY": API_KEY,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw new Error("Failed to fetch result");

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
