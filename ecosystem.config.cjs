module.exports = {
  apps: [
    {
      name: "vibe-coder",
      script: "e:/dev/vibe-coder/dist/server/entry.mjs",
      env: {
        NODE_ENV: "production",
        PORT: "5000",
      },
    },
  ],
};
