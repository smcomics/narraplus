import { Expo } from "expo-server-sdk";
let expo = new Expo();

type SendToOneParams = {
  pushToken: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
};

export async function sendToOne({
  pushToken,
  title,
  body,
  data = {},
  badge,
}: SendToOneParams) {
  if (!Expo.isExpoPushToken(pushToken)) {
    console.error(`Invalid Expo push token: ${pushToken}`);
    return;
  }

  const message = {
    to: pushToken,
    sound: "default",
    title,
    body,
    data,
    badge,
  };

  try {
    const tickets = await expo.sendPushNotificationsAsync([message]);
    console.log("Push ticket:", tickets);
    return tickets;
  } catch (error) {
    console.error("Error sending push notification:", error);
    return null;
  }
}
