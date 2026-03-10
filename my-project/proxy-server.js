import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
const app = express();

app.use('/api', createProxyMiddleware({ 
  target: 'http://195.216.241.66:81/Fitness_PROF/hs/api/v3/club_workload/?club_id=a79874c9-91a4-11e9-9a3e-6c2b598ba92b', // URL вашего целевого API
  changeOrigin: true,
  onProxyRes: function (proxyRes, req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  },
  // pathRewrite: {
  //     '^/api': '', // переписывает путь запроса, удаляя '/api'
  // },
  headers: {
    'apikey': '97be8c0a-5f84-4eff-a18a-3f9f095535a4',
    'Authorization': 'Basic V0VCOjEyMTM1MQ=='
  }
}));

app.listen(3000, () => {
  console.log('Прокси работает на порту 3000');
});

"Access-Control-Allow-Origin", "*"