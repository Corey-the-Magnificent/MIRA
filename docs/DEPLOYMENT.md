# MIRA Deployment Guide

## Table of Contents
- [Prerequisites](#prerequisites)
- [Production Build](#production-build)
- [Deployment Options](#deployment-options)
- [Server Configuration](#server-configuration)
- [Security Considerations](#security-considerations)
- [Monitoring](#monitoring)
- [Rollback Procedures](#rollback-procedures)

## Prerequisites

### System Requirements
- Node.js 16.x or higher
- npm 8.x or higher
- 2GB RAM minimum
- 5GB disk space (including videos)

### Required Files
- All video files in `/videos/slideshow/`
- All avatar images in `/development/frontend/examples/`
- Configured `webpack.prod.js`

## Production Build

### 1. Prepare for Production

```bash
# Clean previous builds
rm -rf dist/

# Install dependencies (production only)
npm ci --production

# Run tests (if available)
npm test

# Build for production
npm run build
```

### 2. Build Output

The production build creates optimized files in `/dist`:

```
dist/
├── index.html
├── main.[hash].js
├── vendor.[hash].js
├── styles.[hash].css
├── development/
│   └── frontend/
│       └── examples/      # Avatar images
└── videos/
    └── slideshow/         # Video files
```

### 3. Verify Build

```bash
# Check build size
du -sh dist/

# List generated files
ls -la dist/

# Test locally (requires local server)
npx serve dist -p 5000
```

## Deployment Options

### Option 1: Static Web Server (Recommended)

#### Nginx Configuration

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name mira.yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name mira.yourdomain.com;

    # SSL certificates
    ssl_certificate /etc/ssl/certs/mira.crt;
    ssl_certificate_key /etc/ssl/private/mira.key;

    # Document root
    root /var/www/mira/dist;
    index index.html;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css text/javascript application/javascript application/json;

    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    # Handle video files
    location /videos/ {
        alias /var/www/mira/dist/videos/;
        add_header Accept-Ranges bytes;

        # Enable video streaming
        mp4;
        mp4_buffer_size 1m;
        mp4_max_buffer_size 5m;
    }

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Logging
    access_log /var/log/nginx/mira.access.log;
    error_log /var/log/nginx/mira.error.log;
}
```

#### Apache Configuration

```apache
<VirtualHost *:443>
    ServerName mira.yourdomain.com
    DocumentRoot /var/www/mira/dist

    # SSL Configuration
    SSLEngine on
    SSLCertificateFile /etc/ssl/certs/mira.crt
    SSLCertificateKeyFile /etc/ssl/private/mira.key

    # Security headers
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-XSS-Protection "1; mode=block"

    # Enable compression
    <IfModule mod_deflate.c>
        AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript
    </IfModule>

    # Cache control
    <FilesMatch "\.(jpg|jpeg|png|gif|ico|css|js)$">
        Header set Cache-Control "max-age=604800, public"
    </FilesMatch>

    # SPA routing
    <Directory /var/www/mira/dist>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted

        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>

    # Video streaming
    <Directory /var/www/mira/dist/videos>
        AddType video/mp4 .mp4
        Header set Accept-Ranges bytes
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/mira.error.log
    CustomLog ${APACHE_LOG_DIR}/mira.access.log combined
</VirtualHost>
```

### Option 2: Docker Deployment

#### Dockerfile

```dockerfile
FROM node:16-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --production

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built files
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy videos and images
COPY videos /usr/share/nginx/html/videos
COPY development/frontend/examples /usr/share/nginx/html/development/frontend/examples

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  mira:
    build: .
    container_name: mira-app
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./videos:/usr/share/nginx/html/videos
      - ./ssl:/etc/nginx/ssl
    restart: unless-stopped
    environment:
      - NODE_ENV=production
```

#### Build and Run

```bash
# Build Docker image
docker build -t mira:latest .

# Run with Docker
docker run -d -p 80:80 -v $(pwd)/videos:/usr/share/nginx/html/videos mira:latest

# Or with Docker Compose
docker-compose up -d
```

### Option 3: Cloud Deployment

#### AWS S3 + CloudFront

```bash
# Build production
npm run build

# Sync to S3
aws s3 sync dist/ s3://mira-bucket/ --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

#### Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

#### Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

## Server Configuration

### File Upload Limits

For nginx, add to server block:
```nginx
client_max_body_size 500M;  # For large video uploads
```

For Apache:
```apache
LimitRequestBody 524288000  # 500MB in bytes
```

### CORS Headers (if needed)

```nginx
location /api/ {
    add_header 'Access-Control-Allow-Origin' '*';
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS';
    add_header 'Access-Control-Allow-Headers' 'Origin, Content-Type, Accept';
}
```

### SSL/TLS Configuration

Use Let's Encrypt for free SSL certificates:

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d mira.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

## Security Considerations

### 1. Content Security Policy

Add to server configuration:
```nginx
add_header Content-Security-Policy "
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval';
    style-src 'self' 'unsafe-inline';
    media-src 'self' blob:;
    img-src 'self' data: blob:;
    font-src 'self' data:;
" always;
```

### 2. Authentication

For production, implement proper authentication:

1. Remove hardcoded password from `simple-app.js`
2. Implement OAuth2/SAML integration
3. Add session management
4. Configure role-based access

### 3. Data Protection

- Use HTTPS everywhere
- Encrypt sensitive data
- Implement audit logging
- Regular security updates

### 4. Rate Limiting

```nginx
limit_req_zone $binary_remote_addr zone=mira:10m rate=10r/s;

location / {
    limit_req zone=mira burst=20;
}
```

## Environment Variables

Create `.env.production`:

```bash
NODE_ENV=production
API_URL=https://api.yourdomain.com
AUTH_URL=https://auth.yourdomain.com
LOG_LEVEL=error
```

## Monitoring

### Health Check Endpoint

Create `/health` endpoint:

```javascript
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        version: '2.0.0',
        timestamp: new Date().toISOString()
    });
});
```

### Logging

Configure centralized logging:

```javascript
// Winston logger configuration
const winston = require('winston');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        new winston.transports.File({ filename: 'combined.log' })
    ]
});
```

### Monitoring Tools

- **Uptime:** Pingdom, UptimeRobot
- **Performance:** New Relic, DataDog
- **Errors:** Sentry, Rollbar
- **Analytics:** Google Analytics, Matomo

## Backup Procedures

### Automated Backups

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backups/mira"
DATE=$(date +%Y%m%d_%H%M%S)

# Backup application files
tar -czf $BACKUP_DIR/app_$DATE.tar.gz /var/www/mira/dist/

# Backup videos
tar -czf $BACKUP_DIR/videos_$DATE.tar.gz /var/www/mira/dist/videos/

# Keep only last 30 days
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete
```

Add to crontab:
```bash
0 2 * * * /path/to/backup.sh
```

## Rollback Procedures

### Quick Rollback

```bash
#!/bin/bash
# rollback.sh

BACKUP_FILE=$1
DEPLOY_DIR="/var/www/mira"

# Stop service
systemctl stop nginx

# Backup current version
mv $DEPLOY_DIR/dist $DEPLOY_DIR/dist.rollback

# Restore from backup
tar -xzf $BACKUP_FILE -C /

# Restart service
systemctl start nginx

echo "Rollback completed"
```

### Blue-Green Deployment

```nginx
upstream mira_backend {
    server blue.mira.local:8080 weight=1;
    server green.mira.local:8080 weight=0;
}

# Switch traffic by adjusting weights
```

## Post-Deployment Checklist

- [ ] Verify all pages load correctly
- [ ] Test video playback
- [ ] Check avatar images display
- [ ] Test keyboard controls
- [ ] Verify classification workflow
- [ ] Test approval process
- [ ] Check FR task creation
- [ ] Review browser console for errors
- [ ] Monitor server logs
- [ ] Test on different browsers
- [ ] Verify SSL certificate
- [ ] Check performance metrics
- [ ] Test backup restoration
- [ ] Update documentation
- [ ] Notify stakeholders

## Troubleshooting Deployment

### Common Issues

1. **404 errors on routes**
   - Check SPA routing configuration
   - Verify index.html exists

2. **Videos not playing**
   - Check video MIME types
   - Verify file permissions
   - Test video streaming headers

3. **Slow loading**
   - Enable gzip compression
   - Implement caching headers
   - Use CDN for static assets

4. **Memory issues**
   - Increase server resources
   - Optimize video file sizes
   - Implement lazy loading

## Support

For deployment issues:
1. Check server logs
2. Review this guide
3. Consult TROUBLESHOOTING.md
4. Contact DevOps team