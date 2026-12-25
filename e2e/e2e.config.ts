import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';
import { BUNDLE_ID } from './tests/support/launch.ts';

// Ported from ../.maestro/release_tests. The build is the one the "iOS - End-to-End tests"
// workflow uploads as `duckduckgo-ios-app`.
const app = {
  bundleId: BUNDLE_ID,
  appPath: process.env.IOS_APP ?? '../DerivedData/Build/Products/Debug-iphonesimulator/DuckDuckGo.app',
  permissions: 'all',
} as const;

export default {
  tests: ['tests/**/*.e2e.ts'],
  targets: [
    {
      name: 'iphone',
      engine: mobile({ platform: 'ios', device: process.env.IOS_DEVICE ?? 'ddg-iphone' }),
      app,
    },
  ],
  workers: 1,
  timeout: 300_000,
  actionTimeout: 20_000,
  assertionTimeout: 15_000,
} satisfies E2EConfig;
