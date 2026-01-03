import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'node:fs';

const PUBLIC_DIR = join(new URL('..', import.meta.url).pathname, 'public', 'test-files');

const FILE_SIZES = [
	{ name: '1mb.bin', size: 1 * 1024 * 1024 }, // 1MB
	{ name: '10mb.bin', size: 10 * 1024 * 1024 }, // 10MB
	{ name: '25mb.bin', size: 25 * 1024 * 1024 }, // 25MB (Cloudflare Workers asset limit)
];

async function generateTestFiles() {
	console.log('Generating test files...');

	// Create directory if it doesn't exist
	if (!existsSync(PUBLIC_DIR)) {
		await mkdir(PUBLIC_DIR, { recursive: true });
	}

	for (const { name, size } of FILE_SIZES) {
		const filePath = join(PUBLIC_DIR, name);

		// Generate random data that is not easily compressible
		const buffer = new Uint8Array(size);
		crypto.getRandomValues(buffer);

		await writeFile(filePath, buffer);
		console.log(`✓ Generated ${name} (${(size / 1024 / 1024).toFixed(2)} MB)`);
	}

	console.log('Test files generation complete!');
}

// Run the script
generateTestFiles().catch((error) => {
	console.error('Error generating test files:', error);
	process.exit(1);
});
