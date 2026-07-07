import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import { Platform } from 'react-native';
import { usePaystack } from 'react-native-paystack-webview';
import { Button } from '../ui/Button';

const Checkout = ({
  email,
  plan,
  planName,
  amount,
  onSuccess,
  onError,
  onCancel,
  loading,
}: {
  email: string;
  plan: string;
  planName: string;
  amount: number;
  onSuccess: (res: any) => void;
  onError: (err: any) => void;
  onCancel: () => void;
  loading: boolean;
}) => {
  const { popup } = usePaystack();

  if (Platform.OS === 'ios') return null;

  const reference = `ref_${Date.now()}`;

  const payNow = async () => {
    await AsyncStorage.setItem(
      'lastPaymentRef',
      JSON.stringify({ ref: reference, planName })
    );

    popup.checkout({
      email: email,
      amount: amount,
      plan: plan,
      reference: reference,
      onSuccess: (res) => onSuccess(res),
      onCancel: () => onCancel(),
      onLoad: (res) => console.log('WebView Loaded:', res),
      onError: (err) => onError(err),
    });
  };

  return (
    <Button
      title="Pay Now"
      onPress={payNow}
      size="small"
      loading={loading}
      icon="lock-closed"
    />
  );
};

export default Checkout;
