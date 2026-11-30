import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

// 非 bundle 产物，但离线访问需要一起缓存
const PUBLIC_FILES = [
    'index.html',
    'favicon.svg',
    'app-icon.svg',
    'manifest.webmanifest',
    'og-image.svg',
    'robots.txt',
]

/**
 * 构建结束后生成 service worker 预缓存清单，文件名带 hash 也能全量离线
 * @returns {import('vite').Plugin} Vite 插件
 */
export function pwaPrecache() {
    let OutDir = ''

    return {
        name: 'washui-pwa-precache',
        apply: 'build',
        configResolved(config) {
            OutDir = config.build.outDir
        },
        writeBundle(_, bundle) {
            const files = new Set(PUBLIC_FILES)
            for (const file of Object.keys(bundle)) {
                if (file.endsWith('.map')) continue
                if (file === 'sw.js' || file === 'precache-manifest.json') continue
                files.add(file)
            }

            writeFileSync(
                join(OutDir, 'precache-manifest.json'),
                `${JSON.stringify([...files].sort(), null, 4)}\n`
            )
        },
    }
}
