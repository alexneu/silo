#!/usr/bin/env node
/*
 * Smoke tests for the SILO website.
 *
 * Requests every page of a running production build (`npm run build && npm start`)
 * and checks that each one loads and shows the content it should.
 *
 * Usage:
 *   npm run test:smoke                                    # tests http://localhost:3000
 *   BASE_URL=http://localhost:3100 npm run test:smoke     # tests another address
 *
 * No dependencies: uses only Node's built-in http/https modules (works on Node 16).
 */

const http = require('http');
const https = require('https');

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const READY_TIMEOUT_MS = 60 * 1000;
const REQUEST_TIMEOUT_MS = 30 * 1000;

// In production, pages/_middleware.ts redirects any request that did not arrive over HTTPS.
// Heroku's router sets this header; we send it too so we test the real pages.
const HTTPS_HEADER = { 'x-forwarded-proto': 'https' };

// ---------------------------------------------------------------------------
// Pages: each must return 200 and contain every listed piece of text.
// ---------------------------------------------------------------------------
const PAGES = [
    { path: '/', text: ['JOIN OUR WEEKLY EVENTS LIST', 'SILO VODKA: NOW AVAILABLE ONLINE', 'BEHIND THE BOOTH'] },
    { path: '/about', text: ['formerly known as Secret Loft'] },
    { path: '/events', text: [] },
    { path: '/open-decks', text: ['Open Decks'] },
    { path: '/faq', text: ['How old do I have to be to enter SILO?'] },
    { path: '/photos', text: ['Photos'] },
    { path: '/tech', text: ['SILO TECHNICAL EQUIPMENT', 'MAIN ROOM SOUND SYSTEM'] },
    { path: '/tables', text: ['TABLE SERVICE MENU'] },
    { path: '/premium', text: ['TABLE SERVICE MENU'] },
    { path: '/location', text: ['90 Scott Ave'] },
    { path: '/contact', text: ['tables@silobrooklyn.com'] },
    { path: '/policies', text: ['SAFER SPACES STATEMENT'] },
    { path: '/privacy', text: ['PRIVACY NOTICE'] },
    { path: '/terms', text: ['Silo Brooklyn LLC'] },
    { path: '/a11y', text: ['wheelchair accessible entrance'] },
    { path: '/covid', text: ['Covid-19 Warning'] },
    { path: '/email-signup', text: ['JOIN OUR WEEKLY EVENTS LIST'] },
];

// Redirects configured in next.config.js.
const REDIRECTS = [
    { path: '/community', to: '/open-decks' },
    { path: '/comedy-and-community', to: '/open-decks' },
    { path: '/sign-up', to: '/' },
];

// Pages that must NOT exist.
const NOT_FOUND = ['/videos', '/this-page-does-not-exist'];

// ---------------------------------------------------------------------------

function request(path, { headers = HTTPS_HEADER } = {}) {
    const url = new URL(BASE_URL + path);
    const client = url.protocol === 'https:' ? https : http;

    return new Promise((resolve, reject) => {
        const req = client.get(url, { headers }, (res) => {
            const chunks = [];
            res.on('data', (chunk) => chunks.push(chunk));
            res.on('end', () => resolve({
                status: res.statusCode,
                headers: res.headers,
                body: Buffer.concat(chunks).toString('utf8'),
            }));
        });
        req.setTimeout(REQUEST_TIMEOUT_MS, () => req.destroy(new Error(`timed out after ${REQUEST_TIMEOUT_MS / 1000}s`)));
        req.on('error', reject);
    });
}

// Strip tags and decode the few entities React emits, so text checks match what visitors see.
function visibleText(html) {
    return html
        .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&').replace(/&#x27;|&apos;/g, "'").replace(/&quot;/g, '"')
        .replace(/\s+/g, ' ');
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

// --- Pages -----------------------------------------------------------------
for (const page of PAGES) {
    test(`${page.path} loads`, async () => {
        const res = await request(page.path);
        assert(res.status === 200, `expected status 200, got ${res.status}`);
        assert(!res.body.includes('Application error'), 'page rendered a Next.js "Application error"');
        const text = visibleText(res.body);
        for (const expected of page.text) {
            assert(text.includes(expected), `missing text: "${expected}"`);
        }
    });
}

// --- Live event data from DICE ----------------------------------------------
test('home page lists events from DICE', async () => {
    const res = await request('/');
    assert(res.body.includes('link.dice.fm'), 'no DICE event links found: the DICE API call may be failing');
});

test('/events lists events from DICE', async () => {
    const res = await request('/events');
    assert(res.body.includes('link.dice.fm'), 'no DICE event links found: the DICE API call may be failing');
});

// --- Redirects ---------------------------------------------------------------
for (const { path, to } of REDIRECTS) {
    test(`${path} redirects to ${to}`, async () => {
        const res = await request(path);
        assert([301, 302, 307, 308].includes(res.status), `expected a redirect, got ${res.status}`);
        const location = new URL(res.headers.location, BASE_URL).pathname;
        assert(location === to, `expected redirect to ${to}, got ${res.headers.location}`);
    });
}

test('plain HTTP requests are redirected to HTTPS', async () => {
    const res = await request('/', { headers: {} });
    assert(res.status === 301, `expected status 301, got ${res.status}`);
    assert(/^https:\/\//.test(res.headers.location || ''), `expected an https:// location, got ${res.headers.location}`);
});

// --- Missing pages -------------------------------------------------------------
for (const path of NOT_FOUND) {
    test(`${path} returns 404`, async () => {
        const res = await request(path);
        assert(res.status === 404, `expected status 404, got ${res.status}`);
        assert(visibleText(res.body).includes('Page not found'), 'missing text: "Page not found"');
        assert(!res.body.includes('Application error'), 'page rendered a Next.js "Application error"');
    });
}

// --- Static files and image optimisation ----------------------------------------
test('favicon is served', async () => {
    const res = await request('/favicon.ico');
    assert(res.status === 200, `expected status 200, got ${res.status}`);
});

test('images in /public are served', async () => {
    const res = await request('/tables1.jpg');
    assert(res.status === 200, `expected status 200, got ${res.status}`);
    assert(/^image\//.test(res.headers['content-type'] || ''), `expected an image, got ${res.headers['content-type']}`);
});

test('Next.js image optimiser converts images to WebP', async () => {
    const res = await request('/_next/image?url=%2Ftables1.jpg&w=640&q=75', {
        headers: { ...HTTPS_HEADER, accept: 'image/webp,image/*' },
    });
    assert(res.status === 200, `expected status 200, got ${res.status}`);
    assert(res.headers['content-type'] === 'image/webp', `expected image/webp, got ${res.headers['content-type']}`);
});

// ---------------------------------------------------------------------------

async function waitForServer() {
    const deadline = Date.now() + READY_TIMEOUT_MS;
    while (Date.now() < deadline) {
        try {
            await request('/favicon.ico');
            return;
        } catch {
            await new Promise((r) => setTimeout(r, 1000));
        }
    }
    throw new Error(`server at ${BASE_URL} did not respond within ${READY_TIMEOUT_MS / 1000}s`);
}

(async () => {
    console.log(`Smoke testing ${BASE_URL}\n`);
    await waitForServer();

    let failed = 0;
    for (const { name, fn } of tests) {
        try {
            await fn();
            console.log(`  ✓ ${name}`);
        } catch (err) {
            failed++;
            console.log(`  ✗ ${name}\n      ${err.message}`);
        }
    }

    console.log(`\n${tests.length - failed} passed, ${failed} failed`);
    process.exit(failed ? 1 : 0);
})().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
