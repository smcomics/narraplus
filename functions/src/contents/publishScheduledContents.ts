import { logger } from "firebase-functions";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { admin } from "../admin";
import { schedule } from "../constants";
import { sendToMany } from "../pushNotification/sendToMany";

const firestore = admin.firestore();

export const publishScheduledContents = onSchedule(schedule, async () => {
  const now = new Date();

  const draftQuery = firestore
    .collection("contents")
    .where("status", "==", "draft")
    .where("schedule", "<=", now);

  const snapshot = await draftQuery.get();

  if (snapshot.empty) {
    console.log("No scheduled comics to publish.");
    logger.info("No scheduled comics to publish.");
    return;
  }

  const batch = firestore.batch();
  snapshot.docs.forEach((doc) => {
    batch.update(doc.ref, { status: "published" });
  });

  await batch.commit();
  logger.info(`✅ Published ${snapshot.size} scheduled comics.`);

  try {
    const usersSnap = await firestore.collection("users").get();
    const pushTokens = usersSnap.docs
      .map((u) => u.data()?.pushToken)
      .filter(Boolean) as string[];

    if (pushTokens.length > 0) {
      const message = {
        title: "New Content Available 🎉",
        body:
          `${snapshot.docs[0].data().title} has been published!` ||
          "A new comic has been published!",
        data: { type: "content", contentId: snapshot.docs[0].id },
      };

      // Optionally, combine messages if you want 1 notification per user
      await sendToMany({ pushTokens, ...message });
      logger.info(`✅ Sent push notifications for ${snapshot.size} contents.`);
    }
  } catch (error) {
    logger.error("Failed to send push notifications:", error);
  }
});
