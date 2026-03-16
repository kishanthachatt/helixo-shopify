import '@testing-library/jest-dom';

jest.mock('@shopify/app-bridge-react', () => ({
  useAuthenticatedFetch: () => jest.fn(),
  useAppBridge: () => ({
    dispatch: jest.fn(),
  }),
  TitleBar: ({ title }) => <div data-testid="title-bar">{title}</div>,
  NavigationMenu: ({ children }) => <div data-testid="nav-menu">{children}</div>,
}));

global.window = Object.create(window);
Object.defineProperty(window, 'shopify', {
  value: {
    config: {
      apiKey: 'test-api-key',
      host: 'test-host',
    },
  },
  writable: true,
});
