FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY web/ /usr/share/nginx/html/
RUN cd /usr/share/nginx/html && \
    script_hash="$(sha256sum app.js | cut -c1-12)" && \
    fridge_hash="$(sha256sum fridge.js | cut -c1-12)" && \
    brand_hash="$(sha256sum brand.js | cut -c1-12)" && \
    decor_hash="$(sha256sum kitchen-decor.js | cut -c1-12)" && \
    style_hash="$(sha256sum style.css | cut -c1-12)" && \
    sed -i "s/src=\"app.js\"/src=\"app.js?v=$script_hash\"/; s/src=\"fridge.js\"/src=\"fridge.js?v=$fridge_hash\"/; s/src=\"brand.js\"/src=\"brand.js?v=$brand_hash\"/; s/src=\"kitchen-decor.js\"/src=\"kitchen-decor.js?v=$decor_hash\"/; s/href=\"style.css\"/href=\"style.css?v=$style_hash\"/" index.html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
