import type { ThemeConfig } from 'antd';

export const theme: ThemeConfig = {
  token: {
    colorPrimary: '#1677ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#ff4d4f',
    colorInfo: '#1677ff',
    borderRadius: 6,
    fontSize: 14,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
  },
  components: {
    Button: {
      colorPrimary: '#1677ff',
      colorPrimaryHover: '#4096ff',
      colorPrimaryActive: '#0958d9',
      borderRadius: 6,
      algorithm: true,
    },
    Card: {
      borderRadius: 8,
      boxShadowSecondary: '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)',
    },
    Table: {
      borderRadius: 6,
      colorBorderSecondary: '#f5f5f5',
    },
    Input: {
      borderRadius: 6,
      colorBorder: '#d9d9d9',
      colorBorderHover: '#4096ff',
    },
    Select: {
      borderRadius: 6,
      colorBorder: '#d9d9d9',
      colorBorderHover: '#4096ff',
    },
    Modal: {
      borderRadiusLG: 8,
      boxShadowTertiary: '0 4px 12px 0 rgba(0, 0, 0, 0.08), 0 8px 24px 0 rgba(0, 0, 0, 0.12), 0 16px 32px 0 rgba(0, 0, 0, 0.12)',
    },
    Menu: {
      borderRadius: 6,
      colorBorderSecondary: '#f5f5f5',
    },
  },
};

export default theme;
