import { firestore } from "@/firebase";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { doc, updateDoc } from "firebase/firestore";
import { Platform } from "react-native";

export const registerForPushNotifications = async (userId: string) => {
  if (!Device.isDevice) {
    console.log("Must use physical device for Push Notifications");
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Push permission not granted");
    return;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  console.log("Push notification token:", token, "for user:", userId);
  await updateDoc(doc(firestore, "users", userId), {
    pushToken: token,
  });

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  return token;
};

export const handleNotificationRouting = (data: any, router: any) => {
  if (!data?.type) {
    router.push("/");
    return;
  }

  switch (data.type) {
    case "content":
      router.push(`/content/${data.id}`);
      break;

    case "subscription":
      router.push(`/account/subscription`);
      break;

    case "community_post":
      router.push(`/community/${data.id}`);
      break;

    case "open_app":
      router.push("/(tabs)");
      break;

    case "coins_reward":
      router.push("/account/sm");
      break;

    default:
      router.push("/");
  }
};
