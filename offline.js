import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

export default function offline() {
  return {
    name: 'fitflow-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = [
        '/index.html',
        ...Object.keys(bundle)
          .filter((p) => p.startsWith('assets/'))
          .map((p) => '/' + p),
      ]
      const template = readFileSync(new URL('./worker.js', import.meta.url), 'utf8')
      const version = createHash('sha256')
        .update(template + JSON.stringify(files) + bundle['index.html'].source)
        .digest('hex')
        .slice(0, 16)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: template
          .replaceAll('BUILD_ID', JSON.stringify(version))
          .replaceAll('ASSET_LIST', JSON.stringify(files)),
      })
    },
  }
}
