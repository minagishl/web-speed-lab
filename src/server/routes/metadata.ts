import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { MetadataResponse } from '../../types';
const metadata = new Hono();

metadata.use('/*', cors());

metadata.get('/', async (c) => {
	const cf = c.req.raw.cf;

	const response: MetadataResponse = {
		ip: c.req.header('CF-Connecting-IP') || 'unknown',
		country: typeof cf?.country === 'string' ? cf.country : 'unknown',
		city: typeof cf?.city === 'string' ? cf.city : 'unknown',
		region: typeof cf?.region === 'string' ? cf.region : 'unknown',
		timezone: typeof cf?.timezone === 'string' ? cf.timezone : 'unknown',
		isp: typeof cf?.asOrganization === 'string' ? cf.asOrganization : 'unknown',
		asn: typeof cf?.asn === 'string' ? cf.asn : 'unknown',
		colo: typeof cf?.colo === 'string' ? cf.colo : 'unknown',
		latitude: typeof cf?.latitude === 'string' ? parseFloat(cf.latitude) : 0,
		longitude: typeof cf?.longitude === 'string' ? parseFloat(cf.longitude) : 0,
	};

	return c.json(response);
});

export default metadata;
