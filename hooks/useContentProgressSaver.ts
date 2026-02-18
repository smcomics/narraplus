import { firestore } from "@/firebase";
import { Content } from "@/types/content.type";
import {
  collection,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { useCallback, useRef } from "react";

type SaveArgs = {
  userId: string;
  contentId: string;
  content: Content;
  duration: number;
  position: number;
  mode: "reading" | "watching";
};

export const useContentProgressSaver = () => {
  const isSavingRef = useRef(false);

  const saveProgress = useCallback(
    async ({
      userId,
      contentId,
      content,
      duration,
      position,
      mode,
    }: SaveArgs) => {
      if (position <= 1 || duration <= 0) {
        return null;
      }

      if (isSavingRef.current) return null;
      isSavingRef.current = true;

      try {
        const isComplete = duration > 0 && position >= duration * 0.95;

        const userRef = doc(firestore, "users", userId);
        const contentRef = doc(firestore, "contents", contentId);
        const analyticsRef = doc(firestore, "analytics", "analytics");
        const progressRef = doc(
          collection(userRef, "contentProgress"),
          contentId,
        );

        await Promise.all([
          updateDoc(contentRef, { totalViews: increment(1) }),
          updateDoc(analyticsRef, { views: increment(1) }),
        ]);

        if (isComplete) {
          await Promise.all([
            updateDoc(contentRef, { totalCompletions: increment(1) }),
            updateDoc(analyticsRef, { completion: increment(1) }),
          ]);
        }

        const progressData = {
          id: contentId,
          thumbnail: content.thumbnail,
          title: content.title,
          length: duration,
          position,
          status: isComplete ? "completed" : "in_progress",
          lastRead: serverTimestamp(),
          mode,
          ...(isComplete && { completions: increment(1) }),
        };

        await setDoc(progressRef, progressData, { merge: true });

        // Coins
        if (isComplete) {
          const coins = content.package === "premium" ? 5 : 1;
          await updateDoc(userRef, {
            coins: increment(coins),
          });
        }

        return isComplete;
      } finally {
        isSavingRef.current = false;
      }
    },
    [],
  );
  return { saveProgress };
};
