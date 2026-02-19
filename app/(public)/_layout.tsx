import { BackgroundAudioProvider } from "@/providers/BackgroundAudioProvider";
import { PublicContentProvider } from "@/providers/PublicProvider";
import { Stack } from "expo-router";

export default function PublicPreviewLayout() {
  return (
    <BackgroundAudioProvider>
      <PublicContentProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </PublicContentProvider>
    </BackgroundAudioProvider>
  );
}
