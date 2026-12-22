import { readPublicProjects, projects } from '../client/src/constants/projects.js'

export function makeProjectFeed(request = fetch, now = Date.now) {
  let cached = projects
  let nextCheck = 0
  let pending

  async function refresh() {
    cached = await readPublicProjects(request, AbortSignal.timeout(4000))
    nextCheck = now() + 3600000
  }

  return async function read() {
    if (now() >= nextCheck && !pending) {
      pending = refresh()
        .catch(() => { nextCheck = now() + 300000 })
        .finally(() => { pending = undefined })
    }
    if (pending) await pending
    return cached
  }
}
export const getProjects = makeProjectFeed()
