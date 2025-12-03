import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

type AppTextProps = TextProps & {
  variant?: 'light' | 'regular' | 'medium' | 'semibold' | 'bold';
  style?: TextStyle | TextStyle[];
  children: React.ReactNode;
};

export default function AppText({
  variant = 'regular',
  style,
  children,
  ...props
}: AppTextProps) {
  let fontFamily: string;

  switch (variant) {
    case 'light':
      fontFamily = 'Fredoka_300Light';
      break;
    case 'medium':
      fontFamily = 'Fredoka_500Medium';
      break;
    case 'semibold':
      fontFamily = 'Fredoka_500SemiBold';
      break;
    case 'bold':
      fontFamily = 'Fredoka_500Bold';
      break;
    default:
      fontFamily = 'Fredoka_400Regular';
  }

  return (
    <Text style={[{ fontFamily }, style]} {...props}>
      {children}
    </Text>
  );
}
