export const BUNDLE_ID = 'com.duckduckgo.mobile.ios';

/**
 * The arguments .maestro/shared/setup.yaml launches the app with. `isOnboardingCompleted` is
 * `ONBOARDING_COMPLETED`, which run_ui_tests.sh and CI set to true. The app looks for the boolean
 * ones as bare words, the way Maestro passes them.
 */
export function launchArguments(extra: Record<string, string | true> = {}): string[] {
  const named: Record<string, string | true> = { isOnboardingCompleted: 'true', isRunningUITests: true, ...extra };
  return Object.entries(named).flatMap(([name, value]) => (value === true ? [name] : [`-${name}`, value]));
}
