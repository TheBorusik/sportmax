import { NextRequest, NextResponse } from "next/server";
import webpush from "web-push";
import { pushSubscriptions, type StoredPushSubscription } from "../subscriptions";

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    "mailto:support@sportmax.ru",
    vapidPublicKey,
    vapidPrivateKey
  );
}

export async function POST(request: NextRequest) {
  if (!vapidPublicKey || !vapidPrivateKey) {
    return NextResponse.json(
      { error: "VAPID keys not configured. Add NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to .env.local" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { title = "Sportmax", body: message = "У вас новое уведомление", url, userId } = body as {
      title?: string;
      body?: string;
      url?: string;
      userId?: string;
    };

    const payload = JSON.stringify({
      title,
      body: message,
      url: url || "/cabinet/dashboard",
    });

    const subsToNotify = userId
      ? [pushSubscriptions.get(userId)].filter(Boolean)
      : Array.from(pushSubscriptions.values());

    if (subsToNotify.length === 0) {
      return NextResponse.json(
        { error: "No subscriptions found" },
        { status: 404 }
      );
    }

    const results = await Promise.allSettled(
      (subsToNotify as StoredPushSubscription[]).map((sub) =>
        webpush.sendNotification(sub, payload)
      )
    );

    const failed = results.filter((r) => r.status === "rejected");
    if (failed.length > 0) {
      failed.forEach((f) => console.error("Push failed:", (f as PromiseRejectedResult).reason));
    }

    return NextResponse.json({
      success: true,
      sent: results.length - failed.length,
      failed: failed.length,
    });
  } catch (error) {
    console.error("Push send error:", error);
    return NextResponse.json(
      { error: "Failed to send notification" },
      { status: 500 }
    );
  }
}
