import openNextWorker from "./.open-next/worker.js";

const CACHEABLE_CONTENT_TYPE = /^text\/html(?:;|$)/i;
const PREVIEW_COOKIE = /(?:^|;\s*)(?:__prerender_bypass|__next_preview_data)=/i;
const PRIVATE_PATH_PREFIXES = ["/api/", "/_next/", "/cdn-cgi/"];

function isPublicCacheRequest(request, url) {
	if (request.method !== "GET") return false;
	if (request.headers.has("cookie")) return false;
	if (request.headers.has("authorization")) return false;
	if (PREVIEW_COOKIE.test(request.headers.get("cookie") || "")) return false;
	if (PRIVATE_PATH_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return false;
	if (url.searchParams.has("preview") || url.searchParams.has("draft")) return false;
	return true;
}

function isCacheableResponse(request, response, url) {
	if (!isPublicCacheRequest(request, url)) return false;
	if (response.status !== 200) return false;
	if (!CACHEABLE_CONTENT_TYPE.test(response.headers.get("content-type") || "")) return false;
	if (response.headers.has("set-cookie")) return false;
	return true;
}

function edgeTtl(pathname) {
	if (pathname === "/") return 300;
	if (pathname.startsWith("/post/") || pathname.startsWith("/recomandare/")) return 86400;
	return 3600;
}

function withPublicCacheHeaders(response, pathname) {
	const headers = new Headers(response.headers);
	const edgeCache = "public, s-maxage=" + edgeTtl(pathname) + ", stale-while-revalidate=86400";
	headers.set("Cache-Control", edgeCache);
	headers.set("CDN-Cache-Control", edgeCache);
	headers.set("Cloudflare-CDN-Cache-Control", edgeCache);
	headers.delete("Pragma");
	headers.delete("Expires");
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		const legacyArticle = url.pathname.match(/^\/(?:stiri|trafic|cultura|meteo|calendar)\/([^/]+)\/?$/);
		if ((request.method === "GET" || request.method === "HEAD") && legacyArticle) {
			return Response.redirect(new URL("/post/" + legacyArticle[1] + "/", url), 308);
		}

		const canReadCache = isPublicCacheRequest(request, url);
		if (canReadCache) {
			try {
				const cached = await caches.default.match(request);
				if (cached) return cached;
			} catch {
				// Cache API failures must never take down the request.
			}
		}

		let response;
		try {
			response = await openNextWorker.fetch(request, env, ctx);
		} catch {
			return new Response("Service temporarily unavailable", {
				status: 503,
				headers: { "Cache-Control": "no-store" },
			});
		}

		if (response.status >= 400) {
			const errHeaders = new Headers(response.headers);
			errHeaders.set("Cache-Control", "private, no-cache, no-store, max-age=0, must-revalidate");
			errHeaders.delete("CDN-Cache-Control");
			errHeaders.delete("Cloudflare-CDN-Cache-Control");
			return new Response(response.body, {
				status: response.status,
				statusText: response.statusText,
				headers: errHeaders,
			});
		}

		if (!isCacheableResponse(request, response, url)) return response;
		const cachedResponse = withPublicCacheHeaders(response, url.pathname);
		ctx.waitUntil(
			(async () => {
				try {
					await caches.default.put(request, cachedResponse.clone());
				} catch {
					// Cache writes are best effort and must not affect the response.
				}
			})(),
		);
		return cachedResponse;
	},
};
