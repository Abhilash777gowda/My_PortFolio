export const profile = {
  name: 'Abhilash R',
  role: 'Full-Stack & AI/Vision Developer',
  availability: 'Open to Software Engineer roles',
  location: 'Bengaluru, India',
  login: 'Abhilash777gowda',
  github: 'https://github.com/Abhilash777gowda',
  linkedin: 'https://www.linkedin.com/in/abhilash-r1',
  email: 'abhilashgowda052003@gmail.com',
  languages: ['Kannada', 'Telugu', 'Hindi', 'English'],
  interests: ['Web development', 'Computer vision', 'Natural language processing', 'Music'],
  experience: [
    {
      role: 'Assistant Instructor & Full-Stack Web Developer',
      company: 'Krishi Abhi Drones LLP',
      location: 'Chikkballapura, India',
      period: 'Nov 2026 – Present',
      summary: 'Supporting DGCA-approved drone pilot training operations while building and automating full-stack web tools, workflows, and internal software.',
      highlights: [
        'Developed and customized web applications and internal automation tools for training logistics and operations.',
        'Assisted with remote pilot training delivery, exam evaluation workflows, and technical documentation.',
      ],
    },
  ],
  education: [
    {
      degree: 'Master of Computer Applications (MCA)',
      short: 'MCA',
      institution: 'Kristu Jayanti College, Bengaluru',
      period: '2026',
      summary: 'Focused on full-stack web engineering, computer vision, and applied natural language processing.',
    },
    {
      degree: 'Bachelor of Computer Applications (BCA)',
      short: 'BCA',
      institution: 'Bangalore North University',
      period: '2024',
      summary: 'Built foundations in data structures, relational databases, software design, and web development.',
    },
  ],
}

export const skills = [
  ['Frontend', 'React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML', 'CSS'],
  ['Backend & Data', 'Node.js', 'Express', 'PostgreSQL', 'Supabase', 'MongoDB', 'SQLite'],
  ['Vision & NLP', 'Python', 'OpenCV', 'PyTorch', 'Streamlit'],
  ['Systems & Tooling', 'Git', 'Qt / QML', 'REST APIs', 'Vite'],
]

const curated = [
  {
    repo: 'omr-scanner',
    name: 'OMR Scanner',
    tagline: 'Computer vision exam grading',
    group: 'AI & vision',
    art: 'scanner',
    stack: ['Python', 'OpenCV', 'Streamlit'],
    summary: 'Grades paper exams from a phone photo and flags unclear answers for review.',
    detail: 'Drone instructors can check an entire class of 30-question answer sheets without entering marks by hand. OpenCV straightens each photo and measures how much of each bubble is filled.',
    problem: 'Manual bubble-sheet checking across a batch of trainee exams is slow, error-prone, and difficult to audit when phone photos are tilted or unevenly lit.',
    approach: 'Detects outer sheet corners to compute a perspective warp, samples calibrated bubble regions with adaptive thresholding, and isolates ambiguous marks for quick human review before export.',
    pipeline: [
      ['Phone photo', 'Arbitrary angle & lighting'],
      ['Perspective warp', 'Corner contour alignment'],
      ['Bubble scoring', 'Fill ratio + ambiguity check'],
      ['Batch export', 'Review flags, CSV & Excel'],
    ],
    stackNotes: [
      ['Python', 'Batch scoring & spreadsheet pipeline'],
      ['OpenCV', 'Corner detection, homography & thresholding'],
      ['Streamlit', 'Interactive upload, flagging & export UI'],
    ],
    features: [
      'Corrects skew using the corners of the sheet',
      'Highlights blank and double-marked answers',
      'Exports batch results to CSV and Excel',
    ],
  },
  {
    repo: 'Pesticide-store',
    name: 'KrishiCare',
    tagline: 'Multilingual agritech platform',
    group: 'Web',
    art: 'field',
    stack: ['Next.js', 'TypeScript', 'Supabase'],
    summary: 'A multilingual crop guide that connects farmers with a local shop over WhatsApp.',
    detail: 'Farmers can browse by crop, look up a problem in their own language and prepare a pickup request. A separate dashboard lets the shop owner review products and stock.',
    problem: 'Local farmers often struggle to identify crop issues in English-only catalogs and coordinate stock availability with nearby agricultural stores.',
    approach: 'Built an accessible mobile-first storefront with instant Kannada, Hindi, and English localization, symptom-guided browsing, a Supabase-backed inventory dashboard, and zero-friction WhatsApp order handoff.',
    pipeline: [
      ['Language & crop', 'Kannada, Hindi or English'],
      ['Symptom lookup', 'Targeted treatment guide'],
      ['Supabase store', 'Live inventory & shop admin'],
      ['WhatsApp pickup', 'Pre-filled local order brief'],
    ],
    stackNotes: [
      ['Next.js', 'Fast SSR pages & localized routing'],
      ['TypeScript', 'Typed catalog, crop & stock models'],
      ['Supabase', 'Product database & owner stock dashboard'],
    ],
    features: [
      'English, Kannada and Hindi crop guides',
      'Mobile search by crop and symptom',
      'WhatsApp handoff for shop pickup',
    ],
    demo: 'https://pesticide-store.vercel.app',
  },
  {
    repo: 'Crimson_CrimeAndAccidentDetection',
    name: 'CRIMSON India',
    tagline: 'Multilingual NLP news analytics',
    group: 'AI & vision',
    art: 'signal',
    stack: ['Python', 'PyTorch', 'Streamlit'],
    summary: 'Classifies Indian news reports and maps coverage of crimes and accidents.',
    detail: 'This project explores how natural language processing can turn multilingual news into a searchable set of reported events. The maps show what newspapers report, which can differ from actual incident rates.',
    problem: 'Regional news articles span multiple languages and formats, making it hard to surface structured crime and accident coverage trends across locations.',
    approach: 'Evaluates PyTorch text classification models on regional news snippets, extracts structured event categories and locations, and presents interactive trend charts with explicit reporting-bias caveats.',
    pipeline: [
      ['Regional news', 'Multi-source article ingestion'],
      ['PyTorch NLP', 'Event & category classification'],
      ['Geo extraction', 'Location & timestamp tagging'],
      ['Trend dashboard', 'Searchable Streamlit maps'],
    ],
    stackNotes: [
      ['Python', 'Ingestion & evaluation workflow'],
      ['PyTorch', 'Multilingual text classification models'],
      ['Streamlit', 'Interactive coverage maps & filters'],
    ],
    features: [
      'Collects reports from regional sources',
      'Compares text classification approaches',
      'Plots locations and trends over time',
    ],
  },
  {
    repo: 'My_PortFolio',
    name: 'Developer portfolio',
    tagline: 'Full-stack portfolio & inbox',
    group: 'Web',
    art: 'portfolio',
    stack: ['React', 'Node.js', 'Express'],
    summary: 'The site you’re exploring, with a GitHub project feed and a lightweight interface.',
    detail: 'The portfolio pairs an offline project snapshot with updates from GitHub. The artwork is rendered ahead of time so the browser can focus on navigation and interaction.',
    problem: 'Developer portfolios often break when external APIs fail, lack accessible keyboard navigation, or require heavy third-party databases for a simple contact form.',
    approach: 'Pairs a pre-rendered React UI and Ctrl+K command palette with an Express server featuring cached GitHub repo sync, an idempotent SQLite private inbox with live delivery receipts, and a single-file Portfolio.html build.',
    pipeline: [
      ['Static + SSR', 'Pre-rendered semantic HTML'],
      ['GitHub cache', 'Hourly public repo sync'],
      ['SQLite inbox', 'Receipt-tracked private messages'],
      ['Standalone HTML', 'Single-file offline export'],
    ],
    stackNotes: [
      ['React', 'Accessible UI, Command Palette & CV modal'],
      ['Node.js', 'Compression, SQLite inbox & build scripts'],
      ['Express', 'Cached GitHub feed & NDJSON streams'],
    ],
    features: [
      'Public repository discovery with cached results',
      'Keyboard-friendly project details and theme switch',
      'Portfolio Q&A and email drafts without a backend',
    ],
  },
  {
    repo: 'KADqgroundcontrol',
    name: 'KAD QGroundControl',
    tagline: 'Drone ground control fork',
    group: 'Robotics',
    art: 'flight',
    stack: ['C++', 'Qt', 'QML'],
    fork: true,
    upstream: 'https://github.com/mavlink/qgroundcontrol',
    summary: 'My fork of the open-source QGroundControl ground station for drones.',
    detail: 'QGroundControl is a cross-platform ground station for planning flights and monitoring vehicles. This repository is a fork of the MAVLink community project. The capabilities below belong to the upstream software.',
    problem: 'Operating autonomous or remote aerial vehicles requires reliable cross-platform mission planning, parameter tuning, and real-time telemetry visualization.',
    approach: 'Maintains a custom fork of the upstream MAVLink QGroundControl C++/Qt/QML codebase for workspace experimentation and ground-station evaluation.',
    pipeline: [
      ['MAVLink stream', 'Vehicle telemetry packets'],
      ['Qt C++ core', 'Flight & parameter state'],
      ['QML cockpit', 'Cross-platform map HUD'],
      ['Mission upload', 'Waypoint & vehicle sync'],
    ],
    stackNotes: [
      ['C++', 'MAVLink protocol & vehicle core'],
      ['Qt', 'Cross-platform runtime & serial/UDP'],
      ['QML', 'Declarative map & HUD interface'],
    ],
    features: [
      'Map-based flight planning',
      'Vehicle configuration',
      'Live flight telemetry',
    ],
  },
]

const urlFor = name => profile.github + '/' + name
export const projects = curated.map(p => ({ ...p, url: urlFor(p.repo) }))

// Only map public repositories owned by this account. Never turn API-provided HTML into DOM.
export function mapRepositories(rows) {
  const visible = new Map()
  for (const row of rows) {
    if (!row || row.private !== false || row.archived || row.disabled || row.visibility !== 'public') continue
    if (row.owner?.login?.toLowerCase() !== profile.login.toLowerCase()) continue
    const name = row.name
    if (typeof name !== 'string' || row.size === 0) continue
    if (!/^[\w.-]+$/.test(name) || ['.', '..', '.github', profile.login.toLowerCase()].includes(name.toLowerCase())) continue
    visible.set(name.toLowerCase(), row)
  }
  const result = []
  for (const p of curated) {
    const key = p.repo.toLowerCase()
    const row = visible.get(key)
    if (!row) continue
    const extra = {}
    if (typeof row.stargazers_count === 'number' && row.stargazers_count > 0) extra.stars = row.stargazers_count
    if (typeof row.pushed_at === 'string' && row.pushed_at) extra.updatedAt = row.pushed_at
    result.push({ ...p, repo: row.name, url: urlFor(row.name), fork: !!row.fork, ...extra })
    visible.delete(key)
  }
  for (const r of visible.values()) {
    const group = ['JavaScript', 'TypeScript', 'HTML', 'CSS', 'Vue', 'Svelte'].includes(r.language) ? 'Web' : 'Other'
    const summary = r.description?.trim().slice(0, 220) || (r.language ? 'A ' + r.language + ' repository on GitHub.' : 'View this project on GitHub.')
    const extra = {}
    if (typeof r.stargazers_count === 'number' && r.stargazers_count > 0) extra.stars = r.stargazers_count
    if (typeof r.pushed_at === 'string' && r.pushed_at) extra.updatedAt = r.pushed_at
    result.push({
      repo: r.name,
      name: r.name,
      tagline: r.language ? r.language + ' repository' : 'GitHub repository',
      group,
      art: 'code',
      url: urlFor(r.name),
      stack: r.language ? [r.language] : [],
      summary,
      detail: summary,
      features: [],
      fork: !!r.fork,
      ...extra,
    })
  }
  return result
}

// This endpoint only reads public repository metadata. No authentication or site data is sent.
export async function readPublicProjects(request, signal) {
  const rows = []
  for (let page = 1; page <= 10; page++) {
    const url = new URL('https://api.github.com/users/' + profile.login + '/repos')
    url.search = new URLSearchParams({ type: 'owner', sort: 'pushed', per_page: 100, page })
    const response = await request(url, {
      headers: { Accept: 'application/vnd.github+json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal,
    })
    if (!response.ok) throw new Error('GitHub unavailable')
    const batch = await response.json()
    if (!Array.isArray(batch)) throw new Error('Unexpected repository data')
    rows.push(...batch)
    if (batch.length < 100) break
  }
  return mapRepositories(rows)
}

export function offlineAnswer(query, list) {
  const q = query.toLowerCase()
  const match = list.find(p => q.includes(p.name.toLowerCase()) || q.includes(p.repo.toLowerCase()) ||
    ({ scanner: /\bomr\b|exam/, field: /krishi|farm|crop/, signal: /crimson|crime|news/, flight: /groundcontrol/ })[p.art]?.test(q))
  if (match) return match.name + ' — ' + match.detail + '\n\n' + match.stack.join(' · ')
  if (/experience|job|company|employer|krishi abhi|drone/.test(q)) {
    return profile.experience.map(e => `${e.role} at ${e.company} (${e.period}) — ${e.summary}`).join('\n')
  }
  if (/linkedin|contact|e-?mail|hire|connect|role|open|availab/.test(q)) {
    return 'Abhilash is open to Software Engineer roles in Bengaluru or remote. Connect on LinkedIn at ' + profile.linkedin + ' or email ' + profile.email + '.'
  }
  if (/speak|fluent|kannada|telugu|hindi/.test(q)) {
    return 'Abhilash speaks ' + profile.languages.join(', ') + '.'
  }
  if (/stack|tech|skill|language|framework|programming/.test(q)) return skills.map(([area, ...items]) => area + ' — ' + items.join(', ')).join('\n')
  if (/education|college|university|mca|bca|degree/.test(q)) return 'Abhilash studied computer applications at Bangalore North University (BCA, 2024) and is pursuing an MCA at Kristu Jayanti College, Bengaluru.'
  if (/resume|cv/.test(q)) return 'You can open or print Abhilash’s built-in CV anytime via the Resume / CV button or by pressing Ctrl+K.'
  if (/project|built|repo|work|github/.test(q)) return list.length ? list.map(p => p.name + (p.fork ? ' (fork)' : '') + ' — ' + p.summary).join('\n\n') : 'See Abhilash’s public repositories at ' + profile.github
  if (/who|about|based|location|where|abhilash/.test(q)) return 'Abhilash R is a full-stack and AI/vision developer based in Bengaluru, India. He builds web applications and works with computer vision and natural language processing.'
  return 'I can answer questions about Abhilash’s projects, experience, skills, education, languages and contact details. Try asking about Krishi Abhi Drones, OMR Scanner or KrishiCare.'
}