export const env = {
  /** When true every service reads the shared dummy JSON instead of calling the API. */
  useMock: import.meta.env.VITE_USE_MOCK !== 'false',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  /** Simulated network latency for mock mode, so loaders/skeletons are visible. */
  mockDelayMs: 350,
}
