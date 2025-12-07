import * as crypto from 'crypto';
import * as functions from 'firebase-functions';
import { admin } from '../admin';
import { encodeEmail } from './helper';

export const generateVerificationCode = functions.https.onCall(
  async (requestData) => {
    const { email } = requestData.data;

    if (!email) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Email is required'
      );
    }

    try {
      const code = crypto.randomInt(100000, 999999).toString();
      const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes
      const docId = `verify-${encodeEmail(email)}`;

      await admin.firestore().collection('verificationCodes').doc(docId).set({
        code,
        expiresAt,
        attempts: 0,
        email,
        type: 'emailVerification',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await admin
        .firestore()
        .collection('mail')
        .add({
          to: email,
          message: {
            subject: 'Verify Your Email - Narraplus Comics',
            html: `
            <h2>Email Verification</h2>
            <p>Your verification code is: <strong>${code}</strong></p>
            <p>This code will expire in 15 minutes.</p>
            <p>Enter this code in the app to complete the process.</p>
            <br>
            <p>If you didn't request this, please ignore this email.</p>
            <br>
            <p>Best regards,<br>Narraplus Comics Team</p>
          `,
          },
        });

      return { success: true };
    } catch (error) {
      console.error(error);
      throw new functions.https.HttpsError(
        'internal',
        'Failed to send verification email'
      );
    }
  }
);
