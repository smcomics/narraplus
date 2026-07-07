import { firestore } from '@/firebase';
import { Content } from '@/types/content.type';
import { doc, updateDoc } from 'firebase/firestore';

export async function trackContentView(
  contentId: string,
  userId: string,
  existingViewIds: unknown[] = [],
) {
  const viewerIds = Array.isArray(existingViewIds) ? [...existingViewIds] : [];

  if (!contentId || !userId || viewerIds.includes(userId)) {
    return;
  }

  const contentRef = doc(firestore, 'contents', contentId);
  await updateDoc(contentRef, {
    viewIds: [...viewerIds, userId],
  });
}

export async function getNextEpisodeForContent(
  content: Content,
  fetchContentsByCollection: (collectionId: string) => Promise<Content[]>,
) {
  const episodes = await fetchContentsByCollection(content.collectionId);
  const sorted = [...episodes].sort(
    (a, b) => a.collectionNum - b.collectionNum,
  );

  return sorted.find((episode) => episode.collectionNum > content.collectionNum) ?? null;
}
