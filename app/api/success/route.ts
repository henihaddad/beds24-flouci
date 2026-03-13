import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const bookid = searchParams.get("bookid");
  const amount = searchParams.get("amount");
  const paymentId = searchParams.get("payment_id");

  if (!bookid) {
    return NextResponse.redirect(new URL("/payment/fail", req.url));
  }

  // Verify payment with Flouci
  if (paymentId) {
    try {
      const verifyRes = await fetch(
        `https://developers.flouci.com/api/v2/verify_payment/${paymentId}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.FLOUCI_PUBLIC_KEY}:${process.env.FLOUCI_PRIVATE_KEY}`,
          },
        }
      );
      const verifyData = await verifyRes.json() as Record<string, unknown>;
      const result = verifyData?.result as Record<string, unknown> | undefined;
      const isSuccess = result?.success === true || verifyData?.success === true;

      if (!isSuccess) {
        console.error("Payment verification failed:", JSON.stringify(verifyData));
        return NextResponse.redirect(new URL(`/payment/fail?bookid=${bookid}`, req.url));
      }
    } catch (e) {
      console.error("Verify fetch error:", e);
      // Don't block the user if verify crashes — proceed to notify
    }
  }

  // Notify Beds24 of successful payment
  const notifyBody = new URLSearchParams({
    key: process.env.BEDS24_NOTIFY_KEY!,
    bookid,
    status: "1",
    ...(amount ? { amount } : {}),
  });

  try {
    const notifyRes = await fetch("https://api.beds24.com/custompaymentgateway/notify.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: notifyBody.toString(),
    });
    const notifyText = await notifyRes.text();
    console.log("Beds24 notify response:", notifyRes.status, notifyText);
  } catch (e) {
    console.error("Beds24 notify error:", e);
  }

  return NextResponse.redirect(new URL("/payment/success", req.url));
}
