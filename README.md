# Web Speed Lab

A minimalist web application for measuring and visualizing network performance using real browser-based tests. Built on Cloudflare Workers with a clean, modern interface.

## Features

- **Download Speed Test** - Measure download speeds using progressively larger test files (1MB, 10MB, 25MB)
- **Upload Speed Test** - Test upload speeds with automatically generated random data
- **Latency Measurement** - Calculate average latency, jitter, and round-trip time
- **Connection Metadata** - Display IP address, location, ISP, and server information
- **Share Results** - Share your speed test results on Twitter or copy to clipboard
- **Clean UI** - Minimalist, shadow-free design inspired by Fast.com and speed.cloudflare.com

## Tech Stack

### Frontend

- **React 19** - UI framework
- **Tailwind CSS v4** - Styling with modern CSS features
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety

### Backend

- **Cloudflare Workers** - Edge computing platform
- **Hono** - Lightweight web framework
- **Assets Binding** - Static file serving

## Project Structure

```
web-speed-lab/
├── src/
│   ├── client/                 # React frontend (SPA)
│   │   ├── components/         # UI components
│   │   ├── lib/                # Speed test logic
│   │   ├── styles/             # Tailwind CSS
│   │   ├── App.tsx             # Main app component
│   │   ├── main.tsx            # Entry point
│   │   └── index.html          # HTML template
│   ├── server/                 # Hono API (Workers)
│   │   ├── routes/             # API endpoints
│   │   └── index.ts            # Workers entry point
│   └── types/                  # TypeScript type definitions
├── public/
│   └── test-files/             # Generated test files (gitignored)
├── scripts/
│   └── generate-test-files.ts  # Build-time file generation
├── dist/                       # Build output (gitignored)
├── wrangler.jsonc              # Cloudflare Workers config
├── package.json
└── README.md
```

## Setup

### Prerequisites

- [Bun](https://bun.sh/) - Fast JavaScript runtime and package manager
- [Cloudflare account](https://dash.cloudflare.com/sign-up) (for deployment)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/minagishl/web-speed-lab.git
cd web-speed-lab
```

2. Install dependencies:

```bash
bun install
```

3. Generate test files:

```bash
bun run generate:testfiles
```

## Development

Start the development server:

```bash
bun run dev
```

This will:

1. Generate test files (1MB, 10MB, 25MB)
2. Start Wrangler dev server at http://localhost:8787

The server includes hot module reloading for both client and server code.

## Build

Build the project for production:

```bash
bun run build
```

This will:

1. Generate test files
2. Build the React client (`dist/client/`)
3. Build the Hono server (`dist/server/`)
4. Copy test files to the client distribution

### Build Scripts

- `bun run build:client` - Build only the React frontend
- `bun run build:server` - Build only the Hono backend
- `bun run generate:testfiles` - Generate speed test files
- `bun run copy:testfiles` - Copy test files to dist

## Deployment

Deploy to Cloudflare Workers:

```bash
bun run deploy
```

Or using Wrangler directly:

```bash
wrangler deploy
```

### First-time Deployment

1. Login to Cloudflare:

```bash
wrangler login
```

2. Deploy:

```bash
bun run deploy
```

## API Endpoints

### Speed Test APIs

- `POST /api/upload` - Upload speed measurement endpoint
- `GET /api/latency?timestamp={time}` - Latency measurement endpoint
- `GET /api/metadata` - Get connection metadata (IP, location, ISP)

### Static Assets

- `GET /test-files/1mb.bin` - 1MB test file
- `GET /test-files/10mb.bin` - 10MB test file
- `GET /test-files/25mb.bin` - 25MB test file

## Configuration

### Cloudflare Workers Settings

Edit `wrangler.jsonc` to configure:

- Worker name
- Compatibility date
- Assets directory
- Environment variables

### Test File Sizes

Edit `scripts/generate-test-files.ts` to customize test file sizes:

```typescript
const FILE_SIZES = [
	{ name: '1mb.bin', size: 1 * 1024 * 1024 },
	{ name: '10mb.bin', size: 10 * 1024 * 1024 },
	{ name: '25mb.bin', size: 25 * 1024 * 1024 },
];
```

**Note:** Cloudflare Workers has a 25MB asset size limit.

## How It Works

### Download Test

1. Fetches progressively larger test files (1MB → 10MB → 25MB)
2. Measures download time using `performance.now()`
3. Calculates speed in Mbps
4. Exits early if speed stabilizes (variance < 10%)

### Upload Test

1. Generates random data in 64KB chunks (crypto.getRandomValues limit)
2. Uploads data via XMLHttpRequest to track progress
3. Tests with progressively larger payloads (1MB → 5MB → 10MB)
4. Exits early if speed stabilizes

### Latency Test

1. Makes 10 ping requests to `/api/latency`
2. Calculates round-trip time using `performance.now()`
3. Estimates one-way latency (RTT / 2)
4. Computes average, min, max, and jitter (standard deviation)

## Environment Variables

No environment variables required for basic operation.

## Browser Support

- Modern browsers with ES2022+ support
- `crypto.getRandomValues()` API
- `navigator.clipboard` API (for copy feature)
- `ReadableStream` API

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes with clear commit messages
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.
