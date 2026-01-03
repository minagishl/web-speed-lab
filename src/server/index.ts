import { Hono } from 'hono';
import { cors } from 'hono/cors';
import uploadRoute from './routes/upload';
import latencyRoute from './routes/latency';
import metadataRoute from './routes/metadata';

type Bindings = {
	ASSETS: Fetcher;
};

const app = new Hono<{ Bindings: Bindings }>();

// Enable CORS for all routes
app.use('/*', cors());

// API routes
app.route('/api/upload', uploadRoute);
app.route('/api/latency', latencyRoute);
app.route('/api/metadata', metadataRoute);

// Serve test files from assets
app.get('/test-files/*', async (c) => {
	const url = new URL(c.req.url);
	const assetResponse = await c.env.ASSETS.fetch(url);

	// Add CORS headers and cache control for test files
	const response = new Response(assetResponse.body, assetResponse);
	response.headers.set('Access-Control-Allow-Origin', '*');
	response.headers.set('Cache-Control', 'public, max-age=31536000');

	return response;
});

// Serve static assets (React SPA)
app.get('/*', async (c) => {
	const url = new URL(c.req.url);
	const assetResponse = await c.env.ASSETS.fetch(url);

	// If asset not found, serve index.html for client-side routing
	if (assetResponse.status === 404) {
		const indexUrl = new URL('/', url.origin);
		return c.env.ASSETS.fetch(indexUrl);
	}

	return assetResponse;
});

export default app;
