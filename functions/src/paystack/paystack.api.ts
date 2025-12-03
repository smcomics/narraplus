import { apiClient } from '../utils/apiClient';

export async function paystackApi<T = any>({
  endpoint,
  method = 'GET',
  data,
}: {
  endpoint: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: any;
}): Promise<T> {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const paystackBaseUrl = process.env.PAYSTACK_BASE_URL;

  console.log('secrete key', secretKey);

  return apiClient<T>({
    url: `${paystackBaseUrl}${endpoint}`,
    method,
    data,
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
  });
}
