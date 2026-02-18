import * as functions from "firebase-functions";
import { paystackApi } from "./paystack.api";

import { admin } from "../admin";
import { sendToOne } from "../pushNotification/sendToOne";
import { calculateNextPaymentDate } from "../utils/helper";

const firestore = admin.firestore();

export const verifyTransaction = functions.https.onCall(async (requestData) => {
  const { reference } = requestData.data;
  const { auth } = requestData;

  if (!reference) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Missing transaction reference",
    );
  }
  if (!auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Must be signed in",
    );
  }

  try {
    const res = await paystackApi<{ data: any }>({
      endpoint: `/transaction/verify/${reference}`,
    });

    const tx = res.data;
    if (tx.status !== "success") {
      throw new functions.https.HttpsError(
        "failed-precondition",
        "Transaction not successful",
      );
    }

    const { customer, paidAt, plan_object } = tx;
    const subscriptionData = {
      status: "active",
      plan: plan_object.name,
      planId: plan_object.plan_code,
      period: plan_object.interval,
      customerCode: customer.customer_code,
      nextPaymentDate: calculateNextPaymentDate(plan_object.interval, paidAt),
      startedAt: paidAt,
    };

    const userRef = firestore.collection("users").doc(auth.uid);
    const userSnap = await userRef.get();
    const pushToken = userSnap.data()?.pushToken;

    await userRef.update({ subscription: subscriptionData });

    try {
      if (pushToken) {
        await sendToOne({
          pushToken,
          title: "Subscription Activated 🎉",
          body: `Your ${plan_object.name} plan is now active.`,
          data: {
            type: "subscription",
          },
        });
      }
    } catch (pushError) {
      console.error("Push notification failed:", pushError);
    }

    return { success: true, subscription: subscriptionData };
  } catch (error: any) {
    console.error(error);
    throw new functions.https.HttpsError("internal", error.message);
  }
});
