import { runDownloadTest } from './download';
import { runUploadTest } from './upload';
import { runLatencyTest } from './latency';
import type { SpeedTestResult, SpeedTestProgress, MetadataResponse } from '../../types';

export async function runFullSpeedTest(onProgress?: (progress: SpeedTestProgress) => void): Promise<SpeedTestResult> {
	// 1. Fetch metadata
	onProgress?.({ stage: 'metadata', progress: 0, message: 'Fetching connection info...' });
	const metadataResponse = await fetch('/api/metadata');
	const metadata = await metadataResponse.json();

	// 2. Latency test
	onProgress?.({ stage: 'latency', progress: 0, message: 'Testing latency...' });
	const latency = await runLatencyTest(10, (p) => {
		onProgress?.({ stage: 'latency', progress: p, message: 'Testing latency...' });
	});

	// 3. Download test
	onProgress?.({ stage: 'download', progress: 0, message: 'Testing download speed...' });
	const download = await runDownloadTest((p) => {
		onProgress?.({ stage: 'download', progress: p, message: 'Testing download speed...' });
	});

	// 4. Upload test
	onProgress?.({ stage: 'upload', progress: 0, message: 'Testing upload speed...' });
	const upload = await runUploadTest((p) => {
		onProgress?.({ stage: 'upload', progress: p, message: 'Testing upload speed...' });
	});

	onProgress?.({ stage: 'complete', progress: 100, message: 'Test complete!' });

	return {
		download,
		upload,
		latency,
		metadata: metadata as MetadataResponse,
	};
}
