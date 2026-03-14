import { NextRequest, NextResponse } from "next/server";
import { pushSubscriptions, type StoredPushSubscription } from "../subscriptions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscription, userId } = body as {
      subscription: StoredPushSubscription;
      userId?: string;
    };

    if (!subscription?.endpoint) {
      return NextResponse.json(
        { error: "Invalid subscription" },
        { status: 400 }
      );
    }

    const key = userId || subscription.endpoint;
    pushSubscriptions.set(key, subscription);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Push subscribe error:", error);
    return NextResponse.json(
      { error: "Failed to save subscription" },
      { status: 500 }
    );
  }
}
