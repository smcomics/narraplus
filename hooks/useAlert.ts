import { useCallback, useState } from 'react';

export interface AlertOptions {
  title: string;
  message: string;
  type?: 'info' | 'warning' | 'error' | 'success' | 'confirm';
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
}

export interface AlertState extends AlertOptions {
  visible: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export const useAlert = () => {
  const [alertState, setAlertState] = useState<AlertState>({
    visible: false,
    title: '',
    message: '',
    type: 'info',
  });

  const showAlert = useCallback((options: AlertOptions) => {
    return new Promise<boolean>((resolve) => {
      setAlertState({
        ...options,
        visible: true,
        onConfirm: () => {
          setAlertState((prev) => ({ ...prev, visible: false }));
          resolve(true);
        },
        onCancel: () => {
          setAlertState((prev) => ({ ...prev, visible: false }));
          resolve(false);
        },
      });
    });
  }, []);

  const hideAlert = useCallback(() => {
    setAlertState((prev) => ({ ...prev, visible: false }));
  }, []);

  return {
    alertState,
    showAlert,
    hideAlert,
  };
};
