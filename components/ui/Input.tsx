import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import AppText from '../TypoGraphy/AppText';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  secureTextEntry?: boolean;
  onToggleSecure?: () => void;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  secureTextEntry,
  onToggleSecure,
  keyboardType,
  ...props
}) => {
  const { theme } = useTheme();
  const isPhoneInput = keyboardType === 'phone-pad';

  return (
    <View style={styles.container}>
      {label && (
        <AppText style={[styles.label, { color: theme.colors.text }]}>
          {label}
        </AppText>
      )}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.colors.surfaceVariant + '80',
            borderColor: error
              ? theme.colors.error
              : theme.colors.surfaceVariant,
          },
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={theme.colors.textSecondary}
            style={styles.icon}
          />
        )}

        <TextInput
          style={[
            styles.input,
            {
              color: theme.colors.text,
              paddingLeft: icon ? 0 : 16,
            },
            isPhoneInput && { letterSpacing: 0.5 },
          ]}
          placeholderTextColor={theme.colors.textTertiary}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          {...props}
        />

        {onToggleSecure && (
          <TouchableOpacity onPress={onToggleSecure} style={styles.eyeIcon}>
            <Ionicons
              name={secureTextEntry ? 'eye-off' : 'eye'}
              size={20}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <AppText style={[styles.error, { color: theme.colors.error }]}>
          {error}
        </AppText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    width: '100%',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: DarkTheme.radius.input,
    borderWidth: 1,
    overflow: 'hidden',
  },
  icon: {
    padding: 16,
  },
  input: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  eyeIcon: {
    padding: 16,
  },
  error: {
    fontSize: 14,
    marginTop: 5,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
});
