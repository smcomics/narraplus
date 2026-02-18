import { PublicContentProvider } from "@/providers/PublicProvider";
import { Stack } from "expo-router";

export default function PublicPreviewLayout() {
  return (
    <PublicContentProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </PublicContentProvider>
  );
}
