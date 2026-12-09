export default {
  routes: [
    {
      method: "POST",
      path: "/volunteers/me",
      handler: "volunteer.createMe",
      config: {
        auth: {},
      },
    },
  ],
};
