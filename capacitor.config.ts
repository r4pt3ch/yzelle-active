import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Android app settings.
 * appId is the app's permanent identity on the phone and in Google Play.
 * Changing it later creates a different app, so confirm it before a Play Store release.
 */
const config: CapacitorConfig = {
  appId: 'com.yzelleactive.app',
  appName: 'Yzelle Active',
  webDir: 'dist',
  backgroundColor: '#111111',
  android: {
    allowMixedContent: false,
  },
  plugins: {
    // Edge-to-edge on Android 15+: the app's CSS already pads for the status and navigation bars.
    SystemBars: { insetsHandling: 'css', initialViewportFitValueHint: 'cover' },
  },
};

export default config;
