import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { LatencyAPIResponse } from '../../types';

const latency = new Hono();

latency.use('/*', cors());

latency.get('/', async (c) => {
	const clientTime = parseInt(c.req.query('timestamp') || '0');
	const serverTime = Date.now();

	const response: LatencyAPIResponse = {
		serverTime,
		clientTime,
		latency: serverTime - clientTime,
	};

	return c.json(response);
});

export default latency;
