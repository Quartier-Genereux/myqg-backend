export default {
  routes: [
    {
      method: "POST",
      path: "/shift-report/create",
      handler: "shift-report.createReport",
      config: {
        auth: {},
        policies: ["global::is-go"],
      },
    },
  ],
};
