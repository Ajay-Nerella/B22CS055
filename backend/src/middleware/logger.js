const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, '../../logs/app.log');

function write(line) {
	fs.appendFileSync(logFile, line + '\n');
}

function loggingMiddleware(req, _res, next) {
	const start = Date.now();
	const id = Math.random().toString(36).slice(2, 10);
	req.log = (message, meta = {}) => {
		const line = JSON.stringify({
			id,
			time: new Date().toISOString(),
			method: req.method,
			url: req.originalUrl,
			message,
			meta,
		});
		write(line);
	};
	req.log('request_start');
	resOnFinish(req, start, id);
	next();
}

function resOnFinish(req, start, id) {
	const onFinish = () => {
		const ms = Date.now() - start;
		const line = JSON.stringify({ id, time: new Date().toISOString(), message: 'request_end', durationMs: ms });
		write(line);
		req.res.removeListener('finish', onFinish);
	};
	req.res.on('finish', onFinish);
}

module.exports = { loggingMiddleware }; 