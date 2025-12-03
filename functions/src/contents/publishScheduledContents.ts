import { logger } from 'firebase-functions';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { admin } from '../admin';
import { schedule } from '../constants';

const firestore = admin.firestore();

export const publishScheduledContents = onSchedule(schedule, async () => {
  const now = new Date();

  const draftQuery = firestore
    .collection('contents')
    .where('status', '==', 'draft')
    .where('schedule', '<=', now);

  const snapshot = await draftQuery.get();

  if (snapshot.empty) {
    console.log('No scheduled comics to publish.');
    logger.info('No scheduled comics to publish.');
    return;
  }

  const batch = firestore.batch();
  snapshot.docs.forEach((doc) => {
    batch.update(doc.ref, { status: 'published' });
  });

  await batch.commit();
  logger.info(`✅ Published ${snapshot.size} scheduled comics.`);
});
