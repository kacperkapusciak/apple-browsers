import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';
import { BUNDLE_ID } from './tests/support/launch.ts';

// Ported from ../.maestro. The build is the one the "iOS - End-to-End tests"
// workflow uploads as `duckduckgo-ios-app`.
const app = {
  bundleId: BUNDLE_ID,
  appPath: process.env.IOS_APP ?? '../DerivedData/Build/Products/Debug-iphonesimulator/DuckDuckGo.app',
  permissions: 'all',
} as const;

export default {
  tests: ['tests/**/*.e2e.ts', '!tests/ipad/**'],
  targets: [
    {
      name: 'iphone',
      engine: mobile({ platform: 'ios', device: process.env.IOS_DEVICE ?? 'ddg-iphone' }),
      app,
    },
  ],
  workers: 1,
  timeout: 600_000,
  actionTimeout: Math.max(20_000, Number(process.env.E2E_PAGE_TIMEOUT ?? 0)),
  // The flows use live sites, and every page load is a few requests.
  assertionTimeout: Number(process.env.E2E_PAGE_TIMEOUT ?? 15_000),
} satisfies E2EConfig;
