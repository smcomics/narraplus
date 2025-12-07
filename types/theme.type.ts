export interface Theme {
  colors: {
    primary: string;
    fillText: string;
    primaryLight: string;
    primaryDark: string;
    secondary: string;
    background: string;
    surface: string;
    surfaceVariant: string;
    error: string;
    text: string;
    textSecondary: string;
    textTertiary: string;
    onPrimary: string;
    onBackground: string;
    onSurface: string;
    success: string;
    warning: string;
    info: string;
    disabled: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    form: number;
    app: number;
    lg: number;
    xl: number;
  };
  typography: {
    fonts: {
      regular: string;
      light: string;
      medium: string;
      semiBold: string;
      bold: string;
    };
    sizes: {
      h1: number;
      h2: number;
      h3: number;
      body: number;
      caption: number;
      small: number;
    };
  };
  effects: {
    shadow: {
      shadowColor: string;
      shadowOffset: {
        width: number;
        height: number;
      };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
    glow: {
      shadowColor: string;
      shadowOffset: {
        width: number;
        height: number;
      };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
  };
  padding: {
    appPadding: number;
    paddingTop: number | undefined;
    glass: number;
  };
  radius: {
    appRadius: number;
    input: number;
    button: number;
  };
  gap: number;
}
