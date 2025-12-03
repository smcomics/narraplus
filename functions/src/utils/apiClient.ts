type ApiClientOptions = {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: any;
  headers?: Record<string, string>;
};

export async function apiClient<T = any>({
  url,
  method = 'GET',
  data,
  headers = {},
}: ApiClientOptions): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: method !== 'GET' && data ? JSON.stringify(data) : undefined,
  });

  const json = await response.json();
  if (!response.ok) {
    throw new Error(json?.message || 'API request failed');
  }

  return json as T;
}
