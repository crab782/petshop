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
      algorithm: true,
    },
    Card: {
      algorithm: true,
    },
    Table: {
      algorithm: true,
    },
    Form: {
      algorithm: true,
    },
    Input: {
      algorithm: true,
    },
    Select: {
      algorithm: true,
    },
    Modal: {
      algorithm: true,
    },
    Tabs: {
      algorithm: true,
    },
    Menu: {
      algorithm: true,
    },
  },
};

export default theme;
