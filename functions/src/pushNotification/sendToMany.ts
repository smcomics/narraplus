import { Expo } from "expo-server-sdk";
let expo = new Expo();

type SendToManyParams = {
  pushTokens: string[];
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
};

export async function sendToMany({
  pushTokens,
  title,
  body,
  data = {},
  badge,
}: SendToManyParams) {
  const messages = pushTokens
    .filter((token) => Expo.isExpoPushToken(token))
    .map((token) => ({
      to: token,
      sound: "default",
      title,
      body,
      data,
      badge,
    }));

  const chunks = expo.chunkPushNotifications(messages);

  const tickets = [];

  for (const chunk of chunks) {
    try {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    } catch (error) {
      console.error("Error sending push batch:", error);
    }
  }

  return tickets;
}
