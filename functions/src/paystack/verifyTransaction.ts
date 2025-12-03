import * as functions from 'firebase-functions';
import { paystackApi } from './paystack.api';

import { admin } from '../admin';
import { calculateNextPaymentDate } from '../utils/helper';

const firestore = admin.firestore();

export const verifyTransaction = functions.https.onCall(async (requestData) => {
  const { reference } = requestData.data;
  const { auth } = requestData;

  if (!reference) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Missing transaction reference'
    );
  }
  if (!auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'Must be signed in'
    );
  }

  try {
    const res = await paystackApi<{ data: any }>({
      endpoint: `/transaction/verify/${reference}`,
    });

    const tx = res.data;
    if (tx.status !== 'success') {
      throw new functions.https.HttpsError(
        'failed-precondition',
        'Transaction not successful'
      );
    }

    const { customer, paidAt, plan_object } = tx;
    const subscriptionData = {
      status: 'active',
      plan: plan_object.name,
      planId: plan_object.plan_code,
      period: plan_object.interval,
      customerCode: customer.customer_code,
      nextPaymentDate: calculateNextPaymentDate(plan_object.interval, paidAt),
      startedAt: paidAt,
    };

    await firestore.collection('users').doc(auth.uid).update({
      subscription: subscriptionData,
    });

    return { success: true, subscription: subscriptionData };
  } catch (error: any) {
    console.error(error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});
