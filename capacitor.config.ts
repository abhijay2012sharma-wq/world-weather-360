import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.worldweather360.app',
  appName: 'WORLD WEATHER 360',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
