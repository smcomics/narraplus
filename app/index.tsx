import { Update } from '@/components/modals/Update';
import Loading from '@/components/ui/Loading';
import { useAppBootstrap } from '@/hooks/useAppBoostrap';
import { useTheme } from '@/providers/ThemeProvider';
import {
  Fredoka_300Light,
  Fredoka_400Regular,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
  useFonts,
} from '@expo-google-fonts/fredoka';
import { StyleSheet, View } from 'react-native';

export default function Index() {
  let [fontsLoaded] = useFonts({
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Fredoka_500Medium,
    Fredoka_300Light,
    Fredoka_400Regular,
  });
  const { theme } = useTheme();

  const { showUpdateModal, handleUpdate } = useAppBootstrap(fontsLoaded);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.loadingContainer}>
        <Loading size="large" variant="orbital" />
        <View style={styles.textContainer}>
          <View style={styles.typingIndicator}>
            <View
              style={[
                styles.typingDot,
                { backgroundColor: theme.colors.primary },
              ]}
            />
            <View
              style={[
                styles.typingDot,
                { backgroundColor: theme.colors.primary },
              ]}
            />
            <View
              style={[
                styles.typingDot,
                { backgroundColor: theme.colors.primary },
              ]}
            />
          </View>
        </View>
      </View>
      <Update visible={showUpdateModal} onUpdate={handleUpdate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 3,
    opacity: 0.6,
  },
});
