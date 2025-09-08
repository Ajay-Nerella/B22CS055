const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const { loggingMiddleware } = require('./middleware/logger');
const apiRoutes = require('./routes/api');
const { getAndIncrementClick } = require('./store/store');

const app = express();

app.use(helmet());
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(loggingMiddleware);
app.use(morgan('combined'));

app.use('/api', apiRoutes);

// client-side handled redirect: backend still exposes resolve endpoint
app.get('/r/:code', (req, res) => {
	const code = req.params.code;
	const record = getAndIncrementClick(code, {
		timestamp: Date.now(),
		source: req.get('referer') || 'direct',
		geo: req.ip,
	});
	if (!record) return res.status(404).json({ error: 'Short URL not found or expired' });
	return res.json({ longUrl: record.longUrl });
});

app.get('/', (_req, res) => {
	res.json({ status: 'ok' });
});

module.exports = app; 