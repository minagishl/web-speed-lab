import { env, createExecutionContext, waitOnExecutionContext, SELF } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';
import worker from '../src/server';
import type { UploadAPIResponse, LatencyAPIResponse, MetadataResponse } from '../src/types';

describe('Web Speed Lab API', () => {
	describe('/api/upload', () => {
		it('should accept POST request with data and return upload info (unit style)', async () => {
			const testData = new Uint8Array(1024); // 1KB test data
			const request = new Request('http://example.com/api/upload', {
				method: 'POST',
				body: testData,
			});
			const ctx = createExecutionContext();
			const response = await worker.fetch(request, env, ctx);
			await waitOnExecutionContext(ctx);

			expect(response.status).toBe(200);
			const data: UploadAPIResponse = await response.json();
			expect(data.receivedBytes).toBe(1024);
			expect(data.duration).toBeGreaterThanOrEqual(0);
			expect(data.timestamp).toBeGreaterThan(0);
		});

		it('should accept POST request with data and return upload info (integration style)', async () => {
			const testData = new Uint8Array(2048); // 2KB test data
			const request = new Request('http://example.com/api/upload', {
				method: 'POST',
				body: testData,
			});
			const response = await SELF.fetch(request);

			expect(response.status).toBe(200);
			const data: UploadAPIResponse = await response.json();
			expect(data.receivedBytes).toBe(2048);
			expect(data.duration).toBeGreaterThanOrEqual(0);
			expect(data.timestamp).toBeGreaterThan(0);
		});
	});

	describe('/api/latency', () => {
		it('should measure latency using timestamp query parameter (unit style)', async () => {
			const clientTime = Date.now() - 10; // Simulate 10ms ago
			const request = new Request(`http://example.com/api/latency?timestamp=${clientTime}`);
			const ctx = createExecutionContext();
			const response = await worker.fetch(request, env, ctx);
			await waitOnExecutionContext(ctx);

			expect(response.status).toBe(200);
			const data: LatencyAPIResponse = await response.json();
			expect(data.clientTime).toBe(clientTime);
			expect(data.serverTime).toBeGreaterThan(clientTime);
			expect(data.latency).toBeGreaterThanOrEqual(0);
		});

		it('should measure latency using timestamp query parameter (integration style)', async () => {
			const clientTime = Date.now() - 5; // Simulate 5ms ago
			const request = new Request(`http://example.com/api/latency?timestamp=${clientTime}`);
			const response = await SELF.fetch(request);

			expect(response.status).toBe(200);
			const data: LatencyAPIResponse = await response.json();
			expect(data.clientTime).toBe(clientTime);
			expect(data.serverTime).toBeGreaterThan(clientTime);
			expect(data.latency).toBeGreaterThanOrEqual(0);
		});

		it('should handle missing timestamp parameter (defaults to 0)', async () => {
			const request = new Request('http://example.com/api/latency');
			const response = await SELF.fetch(request);

			expect(response.status).toBe(200);
			const data: LatencyAPIResponse = await response.json();
			expect(data.clientTime).toBe(0);
			expect(data.serverTime).toBeGreaterThan(0);
			expect(data.latency).toBe(data.serverTime);
		});
	});

	describe('/api/metadata', () => {
		it('should return metadata about the request (unit style)', async () => {
			const request = new Request('http://example.com/api/metadata', {
				headers: {
					'CF-Connecting-IP': '192.0.2.1',
				},
			});
			const ctx = createExecutionContext();
			const response = await worker.fetch(request, env, ctx);
			await waitOnExecutionContext(ctx);

			expect(response.status).toBe(200);
			const data: MetadataResponse = await response.json();
			expect(data).toHaveProperty('ip');
			expect(data).toHaveProperty('country');
			expect(data).toHaveProperty('city');
			expect(data).toHaveProperty('region');
			expect(data).toHaveProperty('timezone');
			expect(data).toHaveProperty('isp');
			expect(data).toHaveProperty('asn');
			expect(data).toHaveProperty('colo');
			expect(data).toHaveProperty('latitude');
			expect(data).toHaveProperty('longitude');
		});

		it('should return metadata about the request (integration style)', async () => {
			const request = new Request('http://example.com/api/metadata', {
				headers: {
					'CF-Connecting-IP': '203.0.113.1',
				},
			});
			const response = await SELF.fetch(request);

			expect(response.status).toBe(200);
			const data: MetadataResponse = await response.json();
			expect(data).toHaveProperty('ip');
			expect(data).toHaveProperty('country');
			expect(data).toHaveProperty('city');
			expect(data).toHaveProperty('region');
			expect(data).toHaveProperty('timezone');
			expect(data).toHaveProperty('isp');
			expect(data).toHaveProperty('asn');
			expect(data).toHaveProperty('colo');
			expect(data).toHaveProperty('latitude');
			expect(data).toHaveProperty('longitude');
		});
	});
});
