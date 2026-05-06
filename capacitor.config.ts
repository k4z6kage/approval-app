<![CDATA[
import { CapacitorConfig } from '@capacitor/core';

const config: CapacitorConfig = {
  appId: 'com.eventorganizer.app',
  appName: 'Event Organizer',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_icon_config_sample",
      iconColor: "#1E88E5",
    },
  },
};

export default config;
</![CDATA[>>