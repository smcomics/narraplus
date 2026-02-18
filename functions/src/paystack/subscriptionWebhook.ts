import * as crypto from "crypto";
import * as functions from "firebase-functions";
import { admin } from "../admin";
import { sendToOne } from "../pushNotification/sendToOne";
import { calculateNextPaymentDate } from "../utils/helper";

const firestore = admin.firestore();
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

export const paystackSubscriptionWebhook = functions.https.onRequest(
  async (req, res): Promise<void> => {
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    const signature = req.headers["x-paystack-signature"] as string | undefined;
    const payload = JSON.stringify(req.body);

    const hash = crypto
      .createHmac("sha512", PAYSTACK_SECRET_KEY!)
      .update(payload)
      .digest("hex");

    if (!signature || hash !== signature) {
      console.warn("Invalid Paystack signature");
      res.status(403).send("Forbidden");
      return;
    }

    const event = req.body;

    try {
      const customerCode = event?.data?.customer?.customer_code;

      if (!customerCode) {
        console.warn("Missing customer code");
        res.status(200).send("ok");
        return;
      }

      const userQuery = await firestore
        .collection("users")
        .where("subscription.customerCode", "==", customerCode)
        .limit(1)
        .get();

      if (userQuery.empty) {
        console.warn("No user found for customerCode:", customerCode);
        res.status(200).send("ok"); // Always ACK Paystack
        return;
      }

      const userDoc = userQuery.docs[0];
      const currentSub = userDoc.data().subscription || {};

      switch (event.event) {
        case "charge.success": {
          const plan = event.data.plan;
          const paidAt = event.data.paid_at
            ? new Date(event.data.paid_at)
            : new Date();

          const subscriptionData = {
            ...currentSub,
            status: "active",
            plan: plan.name,
            planId: plan.plan_code,
            period: plan.interval,
            nextPaymentDate: calculateNextPaymentDate(plan.interval, paidAt),
            startedAt: paidAt,
          };

          await firestore
            .collection("users")
            .doc(userDoc.id)
            .update({ subscription: subscriptionData });

          const pushToken = userDoc.data().pushToken;

          if (pushToken) {
            try {
              await sendToOne({
                pushToken,
                title: "Subscription Activated 🎉",
                body: `Your ${plan.name} plan is now active.`,
                data: {
                  type: "subscription",
                },
              });
            } catch (error) {
              console.error("Push failed:", error);
            }
          }

          console.log("Subscription activated/renewed:", userDoc.id);
          break;
        }

        case "subscription.not_renew": {
          await firestore.collection("users").doc(userDoc.id).update({
            "subscription.status": "expired",
            "subscription.nextPaymentDate": null,
            "subscription.plan": "Free",
          });
          console.log("Subscription set to expired:", userDoc.id);
          break;
        }

        case "subscription.disable": {
          await firestore.collection("users").doc(userDoc.id).update({
            "subscription.status": "canceled",
            "subscription.nextPaymentDate": null,
            "subscription.plan": "Free",
          });
          console.log("Subscription canceled:", userDoc.id);
          break;
        }

        default:
          console.log("Unhandled Paystack event:", event.event);
      }

      res.status(200).send("ok");
      return;
    } catch (error) {
      console.error("Paystack webhook error:", error);
      res.status(500).send("Internal Server Error");
      return;
    }
  },
);
