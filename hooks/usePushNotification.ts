import {
    handleNotificationRouting,
    registerForPushNotifications,
} from "@/services/notification.service";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect } from "react";

export function usePushNotifications(userId?: string) {
  const router = useRouter();

  useEffect(() => {
    if (!userId) return;
    registerForPushNotifications(userId);
  }, [userId]);

  useEffect(() => {
    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;
        handleNotificationRouting(data, router);
      });

    return () => {
      responseListener.remove();
    };
  }, []);
}
