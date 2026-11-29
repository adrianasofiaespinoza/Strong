// Basic checks on the built site (index.html) and on what gets published.
// Run with: npm test (after npm run build).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

test("the build resolved every component include", () => {
    assert.ok(!html.includes("<!--#include"), "index.html still contains <!--#include ...-->");
});

test("CSS is inlined and main.js has a cache-busting hash", () => {
    assert.ok(!html.includes('href="./css/styles.css"'), "styles.css should be inlined, not linked");
    assert.match(html, /<style>[\s\S]+<\/style>/);
    assert.match(html, /\.\/js\/main\.js\?v=[0-9a-f]{8}"/);
});

test("every in-page link points to an existing section id", () => {
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const anchors = new Set([...html.matchAll(/href="#([^"]*)"/g)].map((m) => m[1]).filter(Boolean));
    const missing = [...anchors].filter((a) => !ids.has(a));
    assert.deepEqual(missing, [], `links without a matching id: ${missing.join(", ")}`);
});

test("every local file referenced by the page exists", () => {
    const refs = new Set();
    for (const m of html.matchAll(/(?:src|href)="(\.\/[^"?#]+)/g)) refs.add(m[1]);
    for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
        for (const candidate of m[1].split(",")) {
            const url = candidate.trim().split(/\s+/)[0];
            if (url.startsWith("./")) refs.add(url);
        }
    }
    assert.ok(refs.size > 0, "no local references found");
    const missing = [...refs].filter((ref) => !fs.existsSync(path.join(root, ref)));
    assert.deepEqual(missing, [], `missing files: ${missing.join(", ")}`);
});

test("SEO and social meta tags are present", () => {
    const required = [
        /<title>[^<]+<\/title>/,
        /<meta name="description" content="[^"]+"/,
        /<link rel="canonical" href="https:\/\/stronggait\.com\/"/,
        /<meta property="og:title" content="[^"]+"/,
        /<meta property="og:description" content="[^"]+"/,
        /<meta property="og:image" content="https:\/\/[^"]+"/,
        /<meta property="og:url" content="[^"]+"/,
    ];
    for (const pattern of required) assert.match(html, pattern);
});

// Wrangler publishes the whole repository except what .assetsignore lists.
// Make sure every tracked file is either part of the site or explicitly ignored,
// so source, config or docs never end up on stronggait.com by accident.
test("only site files are published; everything else is in .assetsignore", () => {
    const sitePatterns = [/^index\.html$/, /^css\/styles\.css$/, /^js\//, /^images\//, /^_headers$/, /^sitemap\.xml$/];
    const ignoreEntries = fs
        .readFileSync(path.join(root, ".assetsignore"), "utf8")
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#"));

    const isIgnored = (file) =>
        ignoreEntries.some((entry) => {
            if (entry.startsWith("*.")) return file.endsWith(entry.slice(1));
            return file === entry || file.startsWith(`${entry}/`);
        });

    const tracked = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
    const unexpected = tracked.filter(
        (file) => !isIgnored(file) && !sitePatterns.some((pattern) => pattern.test(file))
    );
    assert.deepEqual(unexpected, [], `files that would be published but are not part of the site: ${unexpected.join(", ")}`);
    assert.ok(ignoreEntries.includes(".git"), ".git must never be published");
});
