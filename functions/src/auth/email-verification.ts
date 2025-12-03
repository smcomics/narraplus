import * as functions from 'firebase-functions';
import { admin } from '../admin';
import { encodeEmail } from '../utils/helper';

export const verifyEmailCode = functions.https.onCall(async (requestData) => {
  const { email, code } = requestData.data;
  const { auth } = requestData;

  if (!email || !code) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Email and code are required'
    );
  }

  if (auth?.token.email !== email) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'You can only verify your own email'
    );
  }

  const docId = `verify-${encodeEmail(email)}`;
  const docRef = admin.firestore().collection('verificationCodes').doc(docId);

  try {
    const doc = await docRef.get();
    if (!doc.exists) {
      throw new functions.https.HttpsError(
        'not-found',
        'No verification code found'
      );
    }

    const data = doc.data()!;
    const now = Date.now();

    // Expiration
    if (data.expiresAt < now) {
      await docRef.delete();
      throw new functions.https.HttpsError(
        'deadline-exceeded',
        'Verification code expired'
      );
    }

    // Too many attempts
    if (data.attempts >= 5) {
      await docRef.delete();
      throw new functions.https.HttpsError(
        'resource-exhausted',
        'Too many attempts'
      );
    }

    // Invalid code
    if (data.code !== code) {
      await docRef.update({
        attempts: admin.firestore.FieldValue.increment(1),
      });
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Invalid verification code'
      );
    }

    // Update Firebase Auth emailVerified
    const user = await admin.auth().getUserByEmail(email);
    await admin.auth().updateUser(user.uid, { emailVerified: true });

    // Clean up
    await docRef.delete();

    return { success: true, user };
  } catch (error) {
    console.error(error);
    throw error instanceof functions.https.HttpsError
      ? error
      : new functions.https.HttpsError('internal', 'Failed to verify code');
  }
});
