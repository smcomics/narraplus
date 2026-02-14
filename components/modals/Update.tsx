import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Button } from '../ui/Button';

interface UpdateModalProps {
  visible: boolean;
  onUpdate: () => void;
}

export const Update: React.FC<UpdateModalProps> = ({ visible, onUpdate }) => {
  const { theme } = useTheme();
  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.container}>
        <View style={styles.content}>
          <Ionicons
            name="cloud-download"
            size={80}
            color={theme.colors.primary}
          />

          <Text style={styles.title}>Update Available</Text>

          <Text style={styles.description}>
            A new version of the app is available. Please update to continue
            using the latest features and improvements.
          </Text>

          <Button
            title="Update Now"
            onPress={onUpdate}
            variant="primary"
            size="small"
            fullWidth={true}
            icon="flame"
            style={{
              flex: 1,
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  updateButton: {
    backgroundColor: '#C82BBE',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  skipButton: {
    marginTop: 20,
    padding: 10,
  },
  skipButtonText: {
    color: '#666',
    fontSize: 14,
  },
});
