import type { DownloadTestResult } from '../../types';

export async function measureDownloadSpeed(fileUrl: string, onProgress?: (progress: number) => void): Promise<DownloadTestResult> {
	const startTime = performance.now();

	const response = await fetch(fileUrl, {
		cache: 'no-store',
		headers: {
			'Cache-Control': 'no-cache',
		},
	});

	if (!response.ok) {
		throw new Error(`Download failed: ${response.status}`);
	}

	const contentLength = parseInt(response.headers.get('Content-Length') || '0');
	const reader = response.body?.getReader();

	if (!reader) {
		throw new Error('Stream not available');
	}

	let bytesDownloaded = 0;

	while (true) {
		const { done, value } = await reader.read();

		if (done) break;

		bytesDownloaded += value.length;

		if (onProgress && contentLength > 0) {
			onProgress((bytesDownloaded / contentLength) * 100);
		}
	}

	const endTime = performance.now();
	const duration = (endTime - startTime) / 1000; // seconds
	const speedMbps = (bytesDownloaded * 8) / (duration * 1000000); // Mbps

	return {
		speedMbps,
		duration,
		bytesDownloaded,
	};
}

export async function runDownloadTest(onProgress?: (progress: number) => void): Promise<DownloadTestResult> {
	// Test sequence: progressively larger files
	const testSequence = ['/test-files/1mb.bin', '/test-files/10mb.bin', '/test-files/25mb.bin'];

	const results: DownloadTestResult[] = [];

	for (const fileUrl of testSequence) {
		const result = await measureDownloadSpeed(fileUrl, onProgress);
		results.push(result);

		// Early exit if speed is stable (variance < 10%)
		if (results.length >= 2) {
			const lastTwo = results.slice(-2);
			const variance = Math.abs(lastTwo[0].speedMbps - lastTwo[1].speedMbps);
			if (variance < lastTwo[0].speedMbps * 0.1) {
				break;
			}
		}
	}

	// Return the maximum speed achieved
	return results.reduce((max, current) => (current.speedMbps > max.speedMbps ? current : max));
}
