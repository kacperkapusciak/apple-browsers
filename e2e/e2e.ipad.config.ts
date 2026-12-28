import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';
import iphone from './e2e.config.ts';

const [target] = iphone.targets;

export default {
  ...iphone,
  tests: ['tests/ipad/**/*.e2e.ts'],
  targets: [{ ...target, name: 'ipad', engine: mobile({ platform: 'ios', device: process.env.IPAD_DEVICE ?? 'ddg-ipad' }) }],
} satisfies E2EConfig;
