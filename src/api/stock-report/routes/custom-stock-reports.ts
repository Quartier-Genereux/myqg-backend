export default {
  routes: [
    {
      method: "POST",
      path: "/stock-report/create",
      handler: "stock-report.createStockReport",
      config: {
        auth: {},
        policies: ["global::is-go"],
      },
    },
  ],
};
