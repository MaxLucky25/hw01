require('dotenv').config();
const http = require('http');
const { version } = require('../package.json');
const logger = require('../logger');

const PORT = process.env.PORT || 3003;

const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const method = req.method;
    const pathName = parsedUrl.pathname;

    logger.info(`Incoming request: ${method} ${pathName}`);

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('x-powered-by', 'Node.js');
    res.setHeader('Cache-Control', 'no-store, no-cache');
    res.setHeader('Connection', 'keep-alive');
    // res.setHeader('Date', new Date().toUTCString());

    if (method === 'GET' && pathName === '/health') {
        logger.info(`Health check: ${method} ${pathName}`);
        res.statusCode = 200;
        res.end(JSON.stringify({ version: version }));
    } else {
        logger.error(`Route not found: ${method} ${pathName}`);
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

server.on('error', (err) => {
    logger.error(`Server error: ${err.message}`);
});

server.listen(PORT, () => {
    logger.info(`Server listening on port ${PORT}`);
});
