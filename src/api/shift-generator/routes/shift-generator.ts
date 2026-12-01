export default {
  routes: [
    {
      method: 'POST',
      path: '/shift-generator/generate',
      handler: 'shift-generator.generate',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};