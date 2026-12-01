export default {
  routes: [
    {
      method: "POST",
      path: "/shifts/:id/register",
      handler: "api::shift-registration.shift-registration.register",
      config: {
        auth: {},
      },
    },
    {
      method: "DELETE",
      path: "/shifts/:id/register",
      handler: "api::shift-registration.shift-registration.cancelRegistration",
      config: {
        auth: {},
      },
    },
  ],
};
