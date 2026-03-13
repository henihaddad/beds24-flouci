import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const bookid = searchParams.get("bookid");

  return NextResponse.redirect(
    new URL(`/payment/fail${bookid ? `?bookid=${bookid}` : ""}`, req.url)
  );
}
