import { firestore } from '@/firebase';
import { Content } from '@/types/content.type';
import {
  collection,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

const persistProgress = async ({
  userId,
  contentId,
  content,
  duration,
  position,
  mode,
}: {
  userId: string;
  contentId: string;
  content: Content;
  duration: number;
  position: number;
  mode: 'reading' | 'watching';
}) => {
  const userRef = doc(firestore, 'users', userId);
  const contentRef = doc(firestore, 'contents', contentId);
  const analyticsRef = doc(firestore, 'analytics', 'analytics');
  const progressRef = doc(collection(userRef, 'contentProgress'), contentId);

  const isComplete = duration > 0 && position >= duration * 0.95;

  // Views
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

  await setDoc(
    progressRef,
    {
      id: contentId,
      length: duration,
      position,
      status: isComplete ? 'completed' : 'in_progress',
      lastRead: serverTimestamp(),
      mode,
    },
    { merge: true },
  );

  if (isComplete) {
    const coins = content.package === 'premium' ? 5 : 1;
    await updateDoc(userRef, { coins: increment(coins) });
  }

  return isComplete;
};

export { persistProgress };
