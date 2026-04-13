/**
 * Theme — Design Token 系统
 *
 * 定义颜色、间距、字号、圆角等设计变量，
 * 供 ThemeManager 在应用级别统一管理和切换。
 *
 * 用法:
 *   const tokens = ThemeManager.current()
 *   Text('Hello')
 *     .fontColor(tokens.colors.primary)
 *     .fontSize(tokens.typography.body.fontSize)
 *     .borderRadius(tokens.radius.md)
 */
/** 颜色系统 */
export interface ColorTokens {
    primary: string;
    primaryVariant: string;
    secondary: string;
    secondaryVariant: string;
    background: string;
    surface: string;
    surfaceVariant: string;
    error: string;
    onPrimary: string;
    onSecondary: string;
    onBackground: string;
    onSurface: string;
    onError: string;
    disabled: string;
    divider: string;
    shadow: string;
}
/** 排版系统 */
export interface TypographyTokens {
    displayLarge: TextStyle;
    displayMedium: TextStyle;
    displaySmall: TextStyle;
    headlineLarge: TextStyle;
    headlineMedium: TextStyle;
    headlineSmall: TextStyle;
    titleLarge: TextStyle;
    titleMedium: TextStyle;
    titleSmall: TextStyle;
    body: TextStyle;
    bodySmall: TextStyle;
    label: TextStyle;
    labelSmall: TextStyle;
    caption: TextStyle;
}
export interface TextStyle {
    fontSize: number;
    fontWeight: number;
    lineHeight: number;
    letterSpacing: number;
}
/** 间距系统 */
export interface SpacingTokens {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    pagePadding: number;
    cardPadding: number;
}
/** 圆角系统 */
export interface RadiusTokens {
    none: number;
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
}
/** 完整 Design Token */
export interface ThemeTokens {
    colors: ColorTokens;
    typography: TypographyTokens;
    spacing: SpacingTokens;
    radius: RadiusTokens;
}
/** 默认亮色主题 */
export const defaultLightTheme: ThemeTokens = {
    colors: {
        primary: '#1A73E8',
        primaryVariant: '#1557B0',
        secondary: '#34A853',
        secondaryVariant: '#2D9249',
        background: '#FAFAFA',
        surface: '#FFFFFF',
        surfaceVariant: '#F5F5F5',
        error: '#D32F2F',
        onPrimary: '#FFFFFF',
        onSecondary: '#FFFFFF',
        onBackground: '#1C1B1F',
        onSurface: '#1C1B1F',
        onError: '#FFFFFF',
        disabled: '#BDBDBD',
        divider: '#E0E0E0',
        shadow: '#1A000000',
    },
    typography: {
        displayLarge: { fontSize: 57, fontWeight: 400, lineHeight: 64, letterSpacing: -0.25 },
        displayMedium: { fontSize: 45, fontWeight: 400, lineHeight: 52, letterSpacing: 0 },
        displaySmall: { fontSize: 36, fontWeight: 400, lineHeight: 44, letterSpacing: 0 },
        headlineLarge: { fontSize: 32, fontWeight: 400, lineHeight: 40, letterSpacing: 0 },
        headlineMedium: { fontSize: 28, fontWeight: 400, lineHeight: 36, letterSpacing: 0 },
        headlineSmall: { fontSize: 24, fontWeight: 400, lineHeight: 32, letterSpacing: 0 },
        titleLarge: { fontSize: 22, fontWeight: 500, lineHeight: 28, letterSpacing: 0 },
        titleMedium: { fontSize: 16, fontWeight: 500, lineHeight: 24, letterSpacing: 0.15 },
        titleSmall: { fontSize: 14, fontWeight: 500, lineHeight: 20, letterSpacing: 0.1 },
        body: { fontSize: 16, fontWeight: 400, lineHeight: 24, letterSpacing: 0.5 },
        bodySmall: { fontSize: 14, fontWeight: 400, lineHeight: 20, letterSpacing: 0.25 },
        label: { fontSize: 12, fontWeight: 500, lineHeight: 16, letterSpacing: 0.5 },
        labelSmall: { fontSize: 11, fontWeight: 500, lineHeight: 16, letterSpacing: 0.5 },
        caption: { fontSize: 12, fontWeight: 400, lineHeight: 16, letterSpacing: 0.4 },
    },
    spacing: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 24,
        xxl: 32,
        pagePadding: 16,
        cardPadding: 16,
    },
    radius: {
        none: 0,
        xs: 2,
        sm: 4,
        md: 8,
        lg: 12,
        xl: 16,
        full: 9999,
    },
};
/** 默认暗色主题 */
export const defaultDarkTheme: ThemeTokens = {
    colors: {
        primary: '#8AB4F8',
        primaryVariant: '#AACBFF',
        secondary: '#81C995',
        secondaryVariant: '#A5D6A7',
        background: '#1C1B1F',
        surface: '#2B2930',
        surfaceVariant: '#333038',
        error: '#EF9A9A',
        onPrimary: '#003257',
        onSecondary: '#003D00',
        onBackground: '#E6E1E5',
        onSurface: '#E6E1E5',
        onError: '#690005',
        disabled: '#625B71',
        divider: '#49454F',
        shadow: '#33000000',
    },
    typography: {
        displayLarge: { fontSize: 57, fontWeight: 400, lineHeight: 64, letterSpacing: -0.25 },
        displayMedium: { fontSize: 45, fontWeight: 400, lineHeight: 52, letterSpacing: 0 },
        displaySmall: { fontSize: 36, fontWeight: 400, lineHeight: 44, letterSpacing: 0 },
        headlineLarge: { fontSize: 32, fontWeight: 400, lineHeight: 40, letterSpacing: 0 },
        headlineMedium: { fontSize: 28, fontWeight: 400, lineHeight: 36, letterSpacing: 0 },
        headlineSmall: { fontSize: 24, fontWeight: 400, lineHeight: 32, letterSpacing: 0 },
        titleLarge: { fontSize: 22, fontWeight: 500, lineHeight: 28, letterSpacing: 0 },
        titleMedium: { fontSize: 16, fontWeight: 500, lineHeight: 24, letterSpacing: 0.15 },
        titleSmall: { fontSize: 14, fontWeight: 500, lineHeight: 20, letterSpacing: 0.1 },
        body: { fontSize: 16, fontWeight: 400, lineHeight: 24, letterSpacing: 0.5 },
        bodySmall: { fontSize: 14, fontWeight: 400, lineHeight: 20, letterSpacing: 0.25 },
        label: { fontSize: 12, fontWeight: 500, lineHeight: 16, letterSpacing: 0.5 },
        labelSmall: { fontSize: 11, fontWeight: 500, lineHeight: 16, letterSpacing: 0.5 },
        caption: { fontSize: 12, fontWeight: 400, lineHeight: 16, letterSpacing: 0.4 },
    },
    spacing: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 24,
        xxl: 32,
        pagePadding: 16,
        cardPadding: 16,
    },
    radius: {
        none: 0,
        xs: 2,
        sm: 4,
        md: 8,
        lg: 12,
        xl: 16,
        full: 9999,
    },
};
