export interface DownloadTestResult {
	speedMbps: number;
	duration: number;
	bytesDownloaded: number;
}

export interface UploadTestResult {
	speedMbps: number;
	duration: number;
	bytesUploaded: number;
}

export interface LatencyTestResult {
	averageMs: number;
	minMs: number;
	maxMs: number;
	jitterMs: number;
	measurements: number[];
}

export interface SpeedTestResult {
	download: DownloadTestResult;
	upload: UploadTestResult;
	latency: LatencyTestResult;
	metadata: MetadataResponse;
}

export interface SpeedTestProgress {
	stage: 'metadata' | 'latency' | 'download' | 'upload' | 'complete';
	progress: number;
	message: string;
}

export interface MetadataResponse {
	ip: string;
	country: string;
	city: string;
	region: string;
	timezone: string;
	isp: string;
	asn: string;
	colo: string;
	latitude: number;
	longitude: number;
}

export interface UploadAPIResponse {
	receivedBytes: number;
	duration: number;
	timestamp: number;
}

export interface LatencyAPIResponse {
	serverTime: number;
	clientTime: number;
	latency: number;
}
