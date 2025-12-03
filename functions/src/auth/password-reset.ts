import * as functions from 'firebase-functions';
import { admin } from '../admin';
import { encodeEmail } from '../utils/helper';

export const verifyPasswordReset = functions.https.onCall(
  async (requestData) => {
    const { email, code, newPassword } = requestData.data;

    if (!email || !code || !newPassword) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Email, code, and new password are required'
      );
    }

    if (newPassword.length < 6) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Password must be at least 6 characters'
      );
    }

    const docId = `verify-${encodeEmail(email)}`;
    const docRef = admin.firestore().collection('verificationCodes').doc(docId);

    try {
      const doc = await docRef.get();
      if (!doc.exists) {
        throw new functions.https.HttpsError(
          'not-found',
          'No reset code found'
        );
      }

      const data = doc.data()!;
      const now = Date.now();

      // Expiration
      if (data.expiresAt < now) {
        await docRef.delete();
        throw new functions.https.HttpsError(
          'deadline-exceeded',
          'Reset code expired'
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
          'Invalid reset code'
        );
      }

      // Update password
      const user = await admin.auth().getUserByEmail(email);
      await admin.auth().updateUser(user.uid, { password: newPassword });

      // Clean up
      await docRef.delete();

      return { success: true };
    } catch (error) {
      console.error('Password reset error:', error);
      throw error instanceof functions.https.HttpsError
        ? error
        : new functions.https.HttpsError(
            'internal',
            'Failed to reset password'
          );
    }
  }
);
