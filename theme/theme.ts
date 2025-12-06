import { Theme } from '@/types/theme.type';
import { StatusBar } from 'react-native';

export const DarkTheme: Theme = {
  colors: {
    primary: '#3c0009',
    primaryLight: '#5c0013', // Medium burgundy
    primaryDark: '#1a0004', // Very dark burgundy
    secondary: '#8d021f', // Deep red that complements burgundy
    background: '#000000',
    surface: 'rgba(40, 0, 8, 0.8)', // Burgundy tinted surface
    surfaceVariant: '#1a0a0d', // Dark burgundy variant
    error: '#dc2626', // Bright red that works with burgundy
    text: '#FFFFFF',
    textSecondary: '#CCCCCC',
    textTertiary: '#888888',
    onPrimary: '#FFFFFF',
    onBackground: '#FFFFFF',
    onSurface: '#FFFFFF',
    success: '#16a34a', // Green that stands out
    warning: '#f59e0b', // Amber warning
    info: '#3b82f6', // Blue that provides contrast
    disabled: '#6b7280', // Gray that works with dark theme
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    form: 12,
    app: 14,
    lg: 16,
    xl: 24,
  },
  typography: {
    fonts: {
      regular: 'Fredoka_400Regular',
      light: 'Fredoka_300Light',
      medium: 'Fredoka_500Medium',
      semiBold: 'Fredoka_600SemiBold',
      bold: 'Fredoka_600SemiBold',
    },
    sizes: {
      h1: 32,
      h2: 24,
      h3: 20,
      body: 16,
      caption: 14,
      small: 12,
    },
  },
  effects: {
    shadow: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 8,
    },
    glow: {
      shadowColor: '#3c0009',
      shadowOffset: {
        width: 0,
        height: 0,
      },
      shadowOpacity: 0.6,
      shadowRadius: 12,
      elevation: 3,
    },
  },
  padding: {
    appPadding: 10,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 10,
    glass: 16,
  },
  radius: {
    appRadius: 20,
    input: 12,
    button: 12,
  },
  gap: 14,
};

// import { Theme } from '@/types/theme.type';
// import { StatusBar } from 'react-native';

// export const DarkTheme: Theme = {
//   colors: {
//     primary: '#C82BBE',
//     primaryLight: '#E04FD6',
//     primaryDark: '#A02096',
//     secondary: '#8B39FF',
//     background: '#000000',
//     surface: 'rgba(255, 255, 255, 0.3)',
//     surfaceVariant: '#1E1E1E',
//     error: '#CF6679',
//     text: '#FFFFFF',
//     textSecondary: '#BBBBBB',
//     textTertiary: '#888888',
//     onPrimary: '#FFFFFF',
//     onBackground: '#FFFFFF',
//     onSurface: '#FFFFFF',
//     success: '#4CAF50',
//     warning: '#6e460aff',
//     info: '#2196F3',
//     disabled: '#9e9e9e',
//   },
//   spacing: {
//     xs: 4,
//     sm: 8,
//     md: 16,
//     lg: 24,
//     xl: 32,
//     xxl: 40,
//   },
//   borderRadius: {
//     sm: 4,
//     md: 8,
//     form: 12,
//     app: 14,
//     lg: 16,
//     xl: 24,
//   },
//   typography: {
//     fonts: {
//       regular: 'Fredoka_400Regular',
//       light: 'Fredoka_300Light',
//       medium: 'Fredoka_500Medium',
//       semiBold: 'Fredoka_600SemiBold',
//       bold: 'Fredoka_600SemiBold',
//     },
//     sizes: {
//       h1: 32,
//       h2: 24,
//       h3: 20,
//       body: 16,
//       caption: 14,
//       small: 12,
//     },
//   },
//   effects: {
//     shadow: {
//       shadowColor: '#000',
//       shadowOffset: {
//         width: 0,
//         height: 4,
//       },
//       shadowOpacity: 0.3,
//       shadowRadius: 4.65,
//       elevation: 8,
//     },
//     glow: {
//       shadowColor: '#C82BBE',
//       shadowOffset: {
//         width: 0,
//         height: 0,
//       },
//       shadowOpacity: 0.5,
//       shadowRadius: 10,
//       elevation: 3,
//     },
//   },
//   padding: {
//     appPadding: 10,
//     paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 10,
//     glass: 16,
//   },
//   radius: {
//     appRadius: 20,
//     input: 12,
//     button: 12,
//   },
//   gap: 14,
// };
