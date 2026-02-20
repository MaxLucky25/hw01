require('dotenv').config();
const http = require('http');
const { version } = require('../package.json');
const logger = require('../logger');
const HTTP_STATUS_CODE = require('./common/constants/statusCode.constants');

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

    if (method === 'GET' && pathName === '/health') {
        logger.info(`Health check: ${method} ${pathName}`);
        res.statusCode = HTTP_STATUS_CODE.OK;
        res.end(JSON.stringify({ version: version }));
    } else {
        logger.error(`Route not found: ${method} ${pathName}`);
        res.statusCode = HTTP_STATUS_CODE.NOT_FOUND;
        res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

server.on('error', (err) => {
    logger.error(`Server error: ${err.message}`);
});

server.listen(PORT, () => {
    logger.info(`Server listening on port ${PORT}`);
});
