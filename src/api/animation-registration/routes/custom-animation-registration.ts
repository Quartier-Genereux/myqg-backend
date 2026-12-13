export default {
  routes: [
    {
      method: "POST",
      path: "/animations/:id/register",
      handler: "api::animation-registration.animation-registration.register",
      config: {
        auth: {},
      },
    },
    {
      method: "DELETE",
      path: "/animations/:id/register",
      handler: "api::animation-registration.animation-registration.cancelRegistration",
      config: {
        auth: {},
      },
    },
  ],
};
