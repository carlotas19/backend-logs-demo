import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  buckets: {
    media: {},
  },
  functions: {
    app: {
      name: "Profiles app",
      source: "./functions/app.ts",
    },
    onupload: {
      name: "Process avatar",
      source: "./functions/onupload.ts",
    },
  },
  triggers: {
    "process-avatar": {
      type: "storage_object_created",
      function: "onupload",
      bucket: "media",
      prefix: "uploads/",
    },
  },
});
