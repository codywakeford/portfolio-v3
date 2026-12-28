# The built site and a small web server, for Cloud Run. dist/ is built before this (.github/workflows/site.yml),
# so what's served is exactly what was checked.
FROM caddy:2.11.9-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY dist /srv
EXPOSE 8080
