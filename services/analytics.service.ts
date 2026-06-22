import { firestore } from '@/firebase';
import { doc, increment, serverTimestamp, setDoc } from 'firebase/firestore';

const ANALYTICS_DOC_PATH = ['analytics', 'analytics'] as const;

export type AnalyticsCounters = Partial<{
  users: number;
  views: number;
  completion: number;
}>;

export async function incrementAnalyticsCounters(
  counters: AnalyticsCounters,
): Promise<boolean> {
  const entries = Object.entries(counters).filter(([, value]) => Boolean(value));

  if (entries.length === 0) {
    return true;
  }

  const payload = entries.reduce<Record<string, unknown>>((acc, [key, value]) => {
    acc[key] = increment(value as number);
    return acc;
  }, {});

  try {
    await setDoc(
      doc(firestore, ...ANALYTICS_DOC_PATH),
      {
        ...payload,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    return true;
  } catch (error) {
    console.warn('Analytics update failed:', error);
    return false;
  }
}
