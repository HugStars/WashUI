/* global self, caches, fetch, Response, URL */

const CACHE = 'washui-docs-v1'
const SCOPE = self.registration.scope
const INDEX = new URL('index.html', SCOPE).toString()
const MANIFEST = new URL('precache-manifest.json', SCOPE).toString()

// 静态资源按扩展名缓存；带 hash 的 JS / CSS 适合 cache-first
const STATIC_PATTERN = /\.(?:js|css|woff2?|ttf|otf|svg|png|jpe?g|webp|gif|ico|webmanifest)$/i

const OFFLINE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>WashUI 离线</title>
<style>
body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
    color: #e8e8e8; background: #1e1e1e; font: 14px/1.6 system-ui, sans-serif; text-align: center; }
a { color: #05cfa4; }
</style>
</head>
<body>
<main>
    <h1>当前处于离线状态</h1>
    <p>缓存页面还没有准备好，联网打开一次后即可离线访问。</p>
    <p><a href="${SCOPE}">返回首页</a></p>
</main>
</body>
</html>`

self.addEventListener('install', event => {
    event.waitUntil(Precache().then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key.startsWith('washui-docs-') && key !== CACHE)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    )
})

self.addEventListener('fetch', event => {
    const request = event.request
    if (request.method !== 'GET') return

    const url = new URL(request.url)
    if (url.origin !== self.location.origin) return

    if (request.mode === 'navigate') {
        event.respondWith(NavigationResponse(request))
        return
    }

    if (!STATIC_PATTERN.test(url.pathname)) return

    event.respondWith(StaticResponse(request))
})

/**
 * 读取构建生成的清单并预缓存全部静态资源；单个文件失败不影响安装
 * @returns {Promise<void>}
 */
async function Precache() {
    const cache = await caches.open(CACHE)
    const files = await FetchManifest()
    const urls = new Set([INDEX, ...files.map(file => new URL(file, SCOPE).toString())])

    await Promise.all([...urls].map(url => cache.add(url).catch(() => {})))
}

/**
 * 读取预缓存清单，清单不存在时至少返回空数组
 * @returns {Promise<string[]>} 相对路径列表
 */
async function FetchManifest() {
    try {
        const response = await fetch(MANIFEST)
        if (!response.ok) return []
        const files = await response.json()
        return Array.isArray(files) ? files : []
    } catch (error) {
        return []
    }
}

/**
 * 导航请求网络优先，失败时回退最近访问的页面或 SPA 入口
 * @param {Request} request 导航请求
 * @returns {Promise<Response>} 页面响应
 */
async function NavigationResponse(request) {
    try {
        const response = await fetch(request)
        if (response.ok) {
            const cache = await caches.open(CACHE)
            cache.put(request, response.clone())
        }
        return response
    } catch (error) {
        const cached = await caches.match(request)
        if (cached) return cached

        const fallback = await caches.match(INDEX)
        if (fallback) return fallback

        return new Response(OFFLINE_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
        })
    }
}

/**
 * 静态资源缓存优先，未命中时回源并写入缓存
 * @param {Request} request 静态资源请求
 * @returns {Promise<Response>} 资源响应
 */
async function StaticResponse(request) {
    const cached = await caches.match(request)
    if (cached) return cached

    const response = await fetch(request)
    if (response.ok) {
        const cache = await caches.open(CACHE)
        cache.put(request, response.clone())
    }
    return response
}
