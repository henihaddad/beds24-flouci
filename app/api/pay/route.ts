import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let bookid: string | undefined;
  let deposit: string | undefined;

  try {
    const contentType = req.headers.get("content-type") ?? "";

    if (contentType.includes("application/json")) {
      const json = await req.json();
      bookid = json.bookid;
      deposit = json.deposit;
    } else {
      // application/x-www-form-urlencoded or multipart/form-data
      const formData = await req.formData();
      bookid = formData.get("bookid")?.toString();
      deposit = formData.get("deposit")?.toString();
    }
  } catch (e) {
    console.error("Failed to parse request body:", e);
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!bookid || !deposit) {
    return NextResponse.json(
      { error: "Missing bookid or deposit" },
      { status: 400 }
    );
  }

  const amountInMillimes = Math.round(parseFloat(deposit) * 1000);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  let flouciRes: Response;
  try {
    flouciRes = await fetch(
      "https://developers.flouci.com/api/v2/generate_payment",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.FLOUCI_PUBLIC_KEY}:${process.env.FLOUCI_PRIVATE_KEY}`,
        },
        body: JSON.stringify({
          amount: amountInMillimes,
          accept_card: "true",
          session_timeout_secs: 1200,
          success_link: `${baseUrl}/api/success?bookid=${bookid}&amount=${deposit}`,
          fail_link: `${baseUrl}/api/fail?bookid=${bookid}`,
          developer_tracking_id: bookid,
        }),
      }
    );
  } catch (e) {
    console.error("Flouci fetch failed:", e);
    return NextResponse.json({ error: "Failed to reach Flouci" }, { status: 500 });
  }

  if (!flouciRes.ok) {
    const err = await flouciRes.text();
    console.error("Flouci error response:", err);
    return NextResponse.json({ error: "Flouci rejected request", detail: err }, { status: 500 });
  }

  const data = await flouciRes.json();
  const paymentLink = data?.result?.link;

  if (!paymentLink) {
    console.error("No payment link in Flouci response:", data);
    return NextResponse.json({ error: "No payment link returned", detail: data }, { status: 500 });
  }

  return NextResponse.redirect(paymentLink, 303);
}
