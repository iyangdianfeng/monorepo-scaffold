import { createTheme, type ThemeOptions } from '@mui/material/styles';
import { lightPalette, darkPalette } from './palette';
import { typography } from './typography';
import { components } from './components';

/**
 * 创建主题配置
 */
const getThemeOptions = (mode: 'light' | 'dark'): ThemeOptions => ({
  palette: mode === 'light' ? lightPalette : darkPalette,
  typography,
  components,
  
  // 形状配置
  shape: {
    borderRadius: 8,
  },
  
  // 间距配置 (默认 8px)
  spacing: 8,
  
  // 过渡配置
  transitions: {
    duration: {
      shortest: 150,
      shorter: 200,
      short: 250,
      standard: 300,
      complex: 375,
      enteringScreen: 225,
      leavingScreen: 195,
    },
  },
  
  // 断点配置
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 960,
      lg: 1280,
      xl: 1920,
    },
  },
  
  // Z-index 配置
  zIndex: {
    mobileStepper: 1000,
    fab: 1050,
    speedDial: 1050,
    appBar: 1100,
    drawer: 1200,
    modal: 1300,
    snackbar: 1400,
    tooltip: 1500,
  },
});

/**
 * 创建浅色主题
 */
export const lightTheme = createTheme(getThemeOptions('light'));

/**
 * 创建深色主题
 */
export const darkTheme = createTheme(getThemeOptions('dark'));

/**
 * 导出主题创建函数
 */
export const createAppTheme = (mode: 'light' | 'dark' = 'light') => {
  return mode === 'light' ? lightTheme : darkTheme;
};

export * from './palette';
export * from './typography';
export * from './components';
