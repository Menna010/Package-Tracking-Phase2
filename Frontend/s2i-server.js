const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
const PUBLIC_DIR = path.join(__dirname, 'public');

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf'
};

const server = http.createServer((req, res) => {
    const requestPath = decodeURIComponent(
        new URL(req.url, 'http://localhost').pathname
    );

    const requestedFile = path.resolve(
        PUBLIC_DIR,
        '.' + requestPath
    );

    if (
        requestedFile !== PUBLIC_DIR &&
        !requestedFile.startsWith(PUBLIC_DIR + path.sep)
    ) {
        res.writeHead(403);
        return res.end('Forbidden');
    }

    fs.stat(requestedFile, (error, stats) => {
        let fileToServe = requestedFile;

        if (!error && stats.isDirectory()) {
            fileToServe = path.join(requestedFile, 'index.html');
        }

        fs.readFile(fileToServe, (fileError, content) => {
            if (fileError) {
                fileToServe = path.join(PUBLIC_DIR, 'index.html');

                return fs.readFile(fileToServe, (fallbackError, fallback) => {
                    if (fallbackError) {
                        res.writeHead(404);
                        return res.end('Not Found');
                    }

                    res.writeHead(200, {
                        'Content-Type': 'text/html'
                    });

                    res.end(fallback);
                });
            }

            const contentType =
                mimeTypes[path.extname(fileToServe).toLowerCase()] ||
                'application/octet-stream';

            res.writeHead(200, {
                'Content-Type': contentType
            });

            res.end(content);
        });
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Frontend server listening on port ${PORT}`);
});
