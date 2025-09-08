const express = require('express');
const Joi = require('joi');
const { createShortUrl, listAll, resolve } = require('../store/store');

const router = express.Router();

const schema = Joi.object({
	longUrl: Joi.string().uri({ scheme: ['http', 'https'] }).required(),
	minutes: Joi.number().integer().min(1).optional(),
	shortcode: Joi.string().alphanum().min(3).max(12).optional(),
});

router.post('/shorten', (req, res) => {
	const { error, value } = schema.validate(req.body);
	if (error) return res.status(400).json({ error: error.details[0].message });
	try {
		const record = createShortUrl(value);
		req.log('shorten_created', { code: record.code });
		return res.json({
			code: record.code,
			shortUrl: `http://localhost:3000/s/${record.code}`,
			expireAt: record.expireAt,
			createdAt: record.createdAt,
			longUrl: record.longUrl,
		});
	} catch (e) {
		return res.status(500).json({ error: 'Failed to create short URL' });
	}
});

router.get('/resolve/:code', (req, res) => {
	const rec = resolve(req.params.code);
	if (!rec) return res.status(404).json({ error: 'Not found or expired' });
	return res.json({ longUrl: rec.longUrl });
});

router.get('/stats', (_req, res) => {
	return res.json(listAll());
});

router.get('/stats/:code', (req, res) => {
	const rec = resolve(req.params.code);
	if (!rec) return res.status(404).json({ error: 'Not found or expired' });
	return res.json(rec);
});

module.exports = router; 