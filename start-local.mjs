import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
if (!existsSync('client/dist/index.html')) throw new Error('Run npm run build first.')
process.env.HOST = 'localhost'
process.env.PORT ||= '5173'
process.env.NODE_ENV = 'production'
await import('./server/index.js')
