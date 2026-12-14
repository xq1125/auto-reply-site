// Vercel Serverless 入口：把整个 Express 应用挂到函数上
const app = require('../server');

module.exports = app;
module.exports.default = app;
