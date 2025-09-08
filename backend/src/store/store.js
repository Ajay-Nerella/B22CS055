const { nanoid } = require('nanoid');

const CODE_LEN = 6;
const DEFAULT_VALIDITY_MIN = 30;

/**
 * Structure: codes[code] = {
 *   code, longUrl, createdAt, expireAt, clicks: number, clickEvents: [ { timestamp, source, geo } ]
 * }
 */
const codes = Object.create(null);

function generateUniqueCode(preferred) {
	if (preferred && !codes[preferred]) return preferred;
	let code = preferred || nanoid(CODE_LEN);
	while (codes[code]) code = nanoid(CODE_LEN);
	return code;
}

function createShortUrl({ longUrl, minutes, shortcode }) {
	const now = Date.now();
	const validMins = Number.isInteger(minutes) && minutes > 0 ? minutes : DEFAULT_VALIDITY_MIN;
	const code = generateUniqueCode(shortcode);
	const expireAt = now + validMins * 60 * 1000;
	codes[code] = { code, longUrl, createdAt: now, expireAt, clicks: 0, clickEvents: [] };
	return codes[code];
}

function resolve(code) {
	const rec = codes[code];
	if (!rec) return null;
	if (Date.now() > rec.expireAt) {
		delete codes[code];
		return null;
	}
	return rec;
}

function getAndIncrementClick(code, event) {
	const rec = resolve(code);
	if (!rec) return null;
	rec.clicks += 1;
	rec.clickEvents.push(event);
	return rec;
}

function listAll() {
	return Object.values(codes).map(r => ({ ...r }));
}

module.exports = { createShortUrl, resolve, getAndIncrementClick, listAll, DEFAULT_VALIDITY_MIN }; 