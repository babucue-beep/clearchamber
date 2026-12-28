import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.boblabs.clearchamber",
  appName: "ClearChamber",
  webDir: "www",
  backgroundColor: "#F4F3EF",
  server: {
    url: "https://clearchamber.vercel.app",
    cleartext: false,
  },
  android: {
    backgroundColor: "#F4F3EF",
    allowMixedContent: false,
  },
};

export default config;
