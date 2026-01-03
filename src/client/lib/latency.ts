import type { LatencyTestResult } from '../../types';

async function measureSingleLatency(): Promise<number> {
	const startTime = performance.now();
	const clientTimestamp = Date.now();

	const response = await fetch(`/api/latency?timestamp=${clientTimestamp}`, {
		cache: 'no-store',
		headers: {
			'Cache-Control': 'no-cache',
		},
	});

	const endTime = performance.now();
	const roundTripTime = endTime - startTime;

	// Estimate one-way latency (half of round-trip time)
	return roundTripTime / 2;
}

export async function runLatencyTest(iterations: number = 10, onProgress?: (progress: number) => void): Promise<LatencyTestResult> {
	const measurements: number[] = [];

	for (let i = 0; i < iterations; i++) {
		const latency = await measureSingleLatency();
		measurements.push(latency);

		if (onProgress) {
			onProgress(((i + 1) / iterations) * 100);
		}

		// Add small delay between measurements
		await new Promise((resolve) => setTimeout(resolve, 100));
	}

	const averageMs = measurements.reduce((a, b) => a + b, 0) / measurements.length;
	const minMs = Math.min(...measurements);
	const maxMs = Math.max(...measurements);

	// Calculate jitter (standard deviation)
	const variance = measurements.reduce((sum, val) => sum + Math.pow(val - averageMs, 2), 0) / measurements.length;
	const jitterMs = Math.sqrt(variance);

	return {
		averageMs,
		minMs,
		maxMs,
		jitterMs,
		measurements,
	};
}
