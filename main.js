const http = require('http');

const PORT = 8008;

const server = http.createServer((req, res) => {
    res.end('Hello LeverX')
})

server.listen(PORT, ()=>{
    console.log(`Server listening on port ${PORT}`);
})