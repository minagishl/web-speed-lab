import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { UploadAPIResponse } from '../../types';

const upload = new Hono();

upload.use('/*', cors());

upload.post('/', async (c) => {
	const startTime = Date.now();

	// Read request body
	const body = await c.req.arrayBuffer();
	const receivedBytes = body.byteLength;

	const duration = Date.now() - startTime;

	const response: UploadAPIResponse = {
		receivedBytes,
		duration,
		timestamp: Date.now(),
	};

	return c.json(response);
});

export default upload;
