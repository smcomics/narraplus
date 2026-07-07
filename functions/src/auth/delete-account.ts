import * as functions from 'firebase-functions';
import { admin } from '../admin';
import type {
  DocumentData,
  DocumentReference,
  Query,
} from 'firebase-admin/firestore';

const db = admin.firestore();
const { FieldValue } = admin.firestore;

type QueryLike = Query<DocumentData>;

async function collectDocs(
  query: QueryLike,
  refs: Map<string, DocumentReference<DocumentData>>,
): Promise<void> {
  const snapshot = await query.get();
  snapshot.docs.forEach((doc) => {
    refs.set(doc.ref.path, doc.ref);
  });
}

async function removeArrayValue(
  query: QueryLike,
  field: string,
  value: string,
): Promise<void> {
  while (true) {
    const snapshot = await query.limit(400).get();
    if (snapshot.empty) break;

    const batch = db.batch();
    snapshot.docs.forEach((doc) => {
      batch.update(doc.ref, {
        [field]: FieldValue.arrayRemove(value),
      });
    });

    await batch.commit();

    if (snapshot.size < 400) break;
  }
}

async function deleteCollectedRefs(
  refs: Map<string, DocumentReference<DocumentData>>,
): Promise<void> {
  const allRefs = Array.from(refs.values());

  for (let i = 0; i < allRefs.length; i += 400) {
    const batch = db.batch();
    allRefs.slice(i, i + 400).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
}

export const deleteAccount = functions.https.onCall(async (requestData) => {
  const uid = requestData.auth?.uid;

  if (!uid) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'You must be signed in to delete your account.',
    );
  }

  const refs = new Map<
    string,
    DocumentReference<DocumentData>
  >();
  const userRef = db.collection('users').doc(uid);
  refs.set(userRef.path, userRef);

  try {
    try {
      const authUser = await admin.auth().getUser(uid);

      if (authUser.email) {
        const verificationCodeRef = db
          .collection('verificationCodes')
          .doc(`verify-${encodeURIComponent(authUser.email)}`);

        refs.set(verificationCodeRef.path, verificationCodeRef);
      }
    } catch (authLookupError) {
      console.warn('Could not load auth user during account deletion:', authLookupError);
    }

    await Promise.all([
      removeArrayValue(db.collection('posts').where('likes', 'array-contains', uid), 'likes', uid),
      removeArrayValue(
        db.collection('postComments').where('likes', 'array-contains', uid),
        'likes',
        uid,
      ),
      removeArrayValue(
        db.collectionGroup('replies').where('likes', 'array-contains', uid),
        'likes',
        uid,
      ),
      removeArrayValue(
        db.collection('contents').where('viewIds', 'array-contains', uid),
        'viewIds',
        uid,
      ),
      removeArrayValue(
        db.collection('contents').where('viewerIds', 'array-contains', uid),
        'viewerIds',
        uid,
      ),
      removeArrayValue(
        db.collection('users').where('referrals', 'array-contains', uid),
        'referrals',
        uid,
      ),
    ]);

    const ownedPostsSnap = await db.collection('posts').where('userId', '==', uid).get();
    for (const postDoc of ownedPostsSnap.docs) {
      refs.set(postDoc.ref.path, postDoc.ref);

      await collectDocs(
        db.collection('postComments').where('postId', '==', postDoc.id),
        refs,
      );

      await collectDocs(
        db.collectionGroup('replies').where('postId', '==', postDoc.id),
        refs,
      );
    }

    await collectDocs(
      db.collection('postComments').where('userId', '==', uid),
      refs,
    );

    await collectDocs(
      db.collectionGroup('replies').where('userId', '==', uid),
      refs,
    );

    await collectDocs(
      db.collectionGroup('reviews').where('userId', '==', uid),
      refs,
    );

    await collectDocs(
      db.collection('users').doc(uid).collection('notifications'),
      refs,
    );

    await collectDocs(
      db.collection('users').doc(uid).collection('contentProgress'),
      refs,
    );

    await collectDocs(
      db.collection('moderationReports').where('reporterUserId', '==', uid),
      refs,
    );

    await collectDocs(
      db.collection('moderationReports').where('ownerUserId', '==', uid),
      refs,
    );

    await collectDocs(
      db.collection('moderationReports').where('targetId', '==', uid),
      refs,
    );

    await collectDocs(
      db.collection('moderationBlocks').where('blockerUserId', '==', uid),
      refs,
    );

    await collectDocs(
      db.collection('moderationBlocks').where('blockedUserId', '==', uid),
      refs,
    );

    await deleteCollectedRefs(refs);

    await admin.auth().deleteUser(uid);

    return { success: true };
  } catch (error) {
    console.error('Failed to delete account:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Failed to delete account.',
    );
  }
});
