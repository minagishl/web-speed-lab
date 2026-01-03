import type { UploadTestResult } from '../../types';

function generateRandomData(sizeInBytes: number): Blob {
	const maxChunkSize = 65536; // crypto.getRandomValues() limit (64KB)
	const chunks: Uint8Array[] = [];
	let remaining = sizeInBytes;

	while (remaining > 0) {
		const chunkSize = Math.min(remaining, maxChunkSize);
		const chunk = new Uint8Array(chunkSize);
		crypto.getRandomValues(chunk);
		chunks.push(chunk);
		remaining -= chunkSize;
	}

	return new Blob(chunks as BlobPart[]);
}

export async function measureUploadSpeed(sizeInMB: number, onProgress?: (progress: number) => void): Promise<UploadTestResult> {
	const sizeInBytes = sizeInMB * 1024 * 1024;
	const data = generateRandomData(sizeInBytes);

	const startTime = performance.now();

	const xhr = new XMLHttpRequest();

	return new Promise((resolve, reject) => {
		xhr.upload.addEventListener('progress', (e: { lengthComputable: any; loaded: number; total: number }) => {
			if (e.lengthComputable && onProgress) {
				onProgress((e.loaded / e.total) * 100);
			}
		});

		xhr.addEventListener('load', () => {
			const endTime = performance.now();
			const duration = (endTime - startTime) / 1000; // seconds
			const speedMbps = (sizeInBytes * 8) / (duration * 1000000); // Mbps

			resolve({
				speedMbps,
				duration,
				bytesUploaded: sizeInBytes,
			});
		});

		xhr.addEventListener('error', () => {
			reject(new Error('Upload failed'));
		});

		xhr.open('POST', '/api/upload');
		xhr.send(data);
	});
}

export async function runUploadTest(onProgress?: (progress: number) => void): Promise<UploadTestResult> {
	// Progressively larger sizes: 1MB, 5MB, 10MB
	const testSequence = [1, 5, 10];
	const results: UploadTestResult[] = [];

	for (const size of testSequence) {
		const result = await measureUploadSpeed(size, onProgress);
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
