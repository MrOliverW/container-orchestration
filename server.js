const express = require('express');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const APP_ENV = process.env.APP_ENV || 'production';

// Landing page
app.get('/', (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>Container Orchestration Demo</title>
      <style>
        body { font-family: system-ui, sans-serif; max-width: 650px; margin: 3rem auto; padding: 0 1rem; line-height: 1.6; color: #1f2937; }
        .card { background: #f3f4f6; border-radius: 8px; padding: 1.25rem; border-left: 4px solid #2563eb; }
        code { background: #e5e7eb; padding: 0.2rem 0.4rem; border-radius: 4px; }
      </style>
    </head>
    <body>
      <h1>OCI Container & Orchestration Service</h1>
      <p>Served dynamically from an isolated, non-root container instance.</p>
      <div class="card">
        <p><strong>Container Hostname / ID:</strong> <code>${os.hostname()}</code></p>
        <p><strong>Environment:</strong> <code>${APP_ENV}</code></p>
        <p><strong>Process Uptime:</strong> <code>${Math.floor(process.uptime())}s</code></p>
        <p><strong>User UID:</strong> <code>${process.getuid ? process.getuid() : 'N/A'}</code> (Non-Root)</p>
      </div>
      <p>Endpoints: <a href="/healthz">/healthz</a> | <a href="/metadata">/metadata</a></p>
    </body>
    </html>
  `);
});

// Liveness / Health check endpoint
app.get('/healthz', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    hostname: os.hostname(),
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// JSON Runtime Metadata endpoint
app.get('/metadata', (req, res) => {
  res.status(200).json({
    hostname: os.hostname(),
    platform: os.platform(),
    arch: os.arch(),
    nodeVersion: process.version,
    memoryUsageMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Graceful shutdown handling for zero-downtime rolling updates
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT} (Host: ${os.hostname()})`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => process.exit(0));
});