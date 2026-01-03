import React, { useState } from 'react';
import { runFullSpeedTest } from '../lib/speedtest';
import type { SpeedTestProgress, SpeedTestResult } from '../../types';

export function SpeedTest() {
	const [isRunning, setIsRunning] = useState(false);
	const [progress, setProgress] = useState<SpeedTestProgress | null>(null);
	const [results, setResults] = useState<SpeedTestResult | null>(null);

	const handleStartTest = async () => {
		setIsRunning(true);
		setResults(null);

		try {
			const result = await runFullSpeedTest((p) => {
				setProgress(p);
			});

			setResults(result);
		} catch (error) {
			console.error('Speed test failed:', error);
			alert('Speed test failed. Please try again.');
		} finally {
			setIsRunning(false);
		}
	};

	return (
		<div className="min-h-screen bg-white p-8">
			<div className="max-w-3xl mx-auto">
				<div className="text-center mb-16">
					<h1 className="text-6xl font-bold mb-2 text-black">Web Speed Lab</h1>
					<p className="text-gray-500">Measure your network performance</p>
				</div>

				{!isRunning && !results && (
					<div className="flex justify-center">
						<button
							onClick={handleStartTest}
							className="px-12 py-4 bg-black text-white text-lg font-medium hover:bg-gray-800 transition-colors"
						>
							Start Test
						</button>
					</div>
				)}

				{isRunning && progress && (
					<div className="space-y-8">
						<div className="text-center text-gray-600 text-lg">{progress.message}</div>
						<div className="w-full h-1 bg-gray-200 overflow-hidden">
							<div className="h-1 bg-black transition-all duration-300" style={{ width: `${progress.progress}%` }} />
						</div>
					</div>
				)}

				{results && (
					<div className="space-y-12">
						<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
							<div className="text-center space-y-2">
								<div className="text-sm text-gray-500 uppercase tracking-wide">Download</div>
								<div className="text-6xl font-bold text-black tabular-nums">{results.download.speedMbps.toFixed(1)}</div>
								<div className="text-sm text-gray-400">Mbps</div>
							</div>

							<div className="text-center space-y-2">
								<div className="text-sm text-gray-500 uppercase tracking-wide">Upload</div>
								<div className="text-6xl font-bold text-black tabular-nums">{results.upload.speedMbps.toFixed(1)}</div>
								<div className="text-sm text-gray-400">Mbps</div>
							</div>

							<div className="text-center space-y-2">
								<div className="text-sm text-gray-500 uppercase tracking-wide">Latency</div>
								<div className="text-6xl font-bold text-black tabular-nums">{results.latency.averageMs.toFixed(0)}</div>
								<div className="text-sm text-gray-400">ms</div>
							</div>
						</div>

						<div className="border-t border-gray-200 pt-8 space-y-4">
							<div className="flex justify-between py-2 text-sm">
								<span className="text-gray-500">IP Address</span>
								<span className="font-mono text-black">{results.metadata.ip}</span>
							</div>
							<div className="flex justify-between py-2 text-sm">
								<span className="text-gray-500">Location</span>
								<span className="text-black">
									{results.metadata.city}, {results.metadata.country}
								</span>
							</div>
							<div className="flex justify-between py-2 text-sm">
								<span className="text-gray-500">ISP</span>
								<span className="text-black">{results.metadata.isp}</span>
							</div>
							<div className="flex justify-between py-2 text-sm">
								<span className="text-gray-500">Server</span>
								<span className="text-black">{results.metadata.colo}</span>
							</div>
						</div>

						<div className="flex justify-center pt-4">
							<button
								onClick={handleStartTest}
								className="px-12 py-4 bg-black text-white text-lg font-medium hover:bg-gray-800 transition-colors"
							>
								Test Again
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
