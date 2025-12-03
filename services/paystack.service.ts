import { functions } from '@/firebase';
import { VerifyTransactionResponse } from '@/types/subscription.type';
import { httpsCallable } from 'firebase/functions';

export const verifyTransaction = async (reference: string) => {
  const verify = httpsCallable<
    { reference: string },
    VerifyTransactionResponse
  >(functions, 'verifyTransaction');

  const response = await verify({
    reference,
  });

  return response;
};
