// Builds the Node Folds blog from design/blog/posts.json and design/blog/posts/<slug>.html.
// Writes: nodefolds/blog.html (index), nodefolds/blog/<slug>.html (articles), nodefolds/blog/feed.xml (RSS),
// nodefolds/sitemap.xml, and the "From the blog" block on nodefolds/index.html (between the blog markers).
// Run: node design/blog/build.mjs   (covers: node design/blog/covers.mjs)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const SITE = join(ROOT, "nodefolds");
const ORIGIN = "https://nodefolds.com";
const posts = JSON.parse(readFileSync(join(HERE, "posts.json"), "utf8"))
  .sort((a, b) => (b.date + (b.featured ? 1 : 0)).localeCompare(a.date + (a.featured ? 1 : 0)));

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const body = p => readFileSync(join(HERE, "posts", p.slug + ".html"), "utf8").trim();
const minutes = p => Math.max(1, Math.round(body(p).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 230));
const cover = p => "/img/blog/" + p.slug + ".webp";
const og = p => ORIGIN + "/img/blog/" + p.slug + "-og.jpg";
const url = p => ORIGIN + "/blog/" + p.slug;
const ld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>";
const ORG = { "@type": "Organization", name: "Node Folds", url: ORIGIN + "/", logo: { "@type": "ImageObject", url: ORIGIN + "/img/nf-icon-512.png" } };

const head = ({ title, description, canonical, image, type, extra = "" }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/img/nf-icon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="/img/nf-icon-192.png" sizes="192x192" type="image/png">
<link rel="icon" href="/img/nf-icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/nf-icon-180.png">
<link rel="alternate" type="application/rss+xml" title="Node Folds Blog" href="${ORIGIN}/blog/feed.xml">
<meta name="theme-color" content="#000000">
<meta property="og:site_name" content="Node Folds">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@nodefolds">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${image}">
${extra}<link rel="preload" href="/inter-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/blog/blog.css">
</head>
<body>
<header class="topbar"><div class="wrap"><a class="brand" href="/"><img src="/img/nodefolds-mark-white.svg" alt="" width="24" height="24"><span>Node Folds</span></a><nav class="toplinks" aria-label="Main"><a class="hide-s" href="/">Company</a><a class="hide-s" href="/vesper">Vesper</a><a href="/blog" aria-current="page">Blog</a><a class="hide-s" href="/support">Support</a><a class="btn w" href="/vesper">Explore Vesper</a></nav></div></header>
`;

const foot = `<footer class="foot"><div class="wrap"><span>Copyright © 2026 Node Folds. All rights reserved.</span><nav aria-label="Company"><a href="/">Node Folds</a><a href="/vesper">Vesper</a><a href="/blog">Blog</a><a href="/blog/feed.xml">RSS</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></div></footer>
</body>
</html>
`;

const tile = (p, h = "h3") => `<a class="tile" href="/blog/${p.slug}"><div class="timg"><img src="${cover(p)}" alt="${esc(p.alt)}" width="1200" height="630" loading="lazy"></div><div class="ttxt"><span class="cat">${esc(p.category)}</span><${h}>${esc(p.title)}</${h}><p>${esc(p.dek)}</p><span class="date"><time datetime="${p.date}">${fmt(p.date)}</time></span></div></a>`;

// articles
for (const p of posts) {
  const i = posts.indexOf(p), rel = [posts[(i + 1) % posts.length], posts[(i + 2) % posts.length]].filter(x => x !== p);
  const extra = ld({ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.description, image: [og(p)], datePublished: p.date, dateModified: p.updated || p.date, articleSection: p.category, author: ORG, publisher: ORG, mainEntityOfPage: { "@type": "WebPage", "@id": url(p) }, url: url(p), inLanguage: "en" }) + "\n" +
    ld({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Node Folds", item: ORIGIN + "/" }, { "@type": "ListItem", position: 2, name: "Blog", item: ORIGIN + "/blog" }, { "@type": "ListItem", position: 3, name: p.title, item: url(p) }] }) + "\n" +
    `<meta property="article:published_time" content="${p.date}">\n<meta property="article:section" content="${esc(p.category)}">\n`;
  const html = head({ title: p.seoTitle + " · Node Folds", description: p.description, canonical: url(p), image: og(p), type: "article", extra }) +
`<main>
<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/blog">Blog</a><span aria-hidden="true">/</span><span>${esc(p.category)}</span></nav></div>
<article>
<header class="wrap ahead"><span class="cat">${esc(p.category)}</span><h1>${esc(p.title)}</h1><p class="dek">${esc(p.dek)}</p><div class="ameta"><span>By Node Folds</span><i></i><time datetime="${p.date}">${fmt(p.date)}</time><i></i><span>${minutes(p)} min read</span></div></header>
<div class="wrap"><figure class="cover" style="margin-top:0"><img src="${cover(p)}" alt="${esc(p.alt)}" width="1200" height="630" fetchpriority="high"></figure></div>
<div class="wrap"><div class="body">
${body(p)}
</div>
<div class="share"><span>Found this useful? Pass it on.</span><button class="btn g" type="button" id="copy">Copy link</button><a class="btn g" href="https://x.com/intent/post?text=${encodeURIComponent(p.title)}&amp;url=${encodeURIComponent(url(p))}" target="_blank" rel="noopener">Share on X</a></div></div>
</article>
<section class="wrap more" aria-labelledby="more"><div class="sec-h"><h2 id="more">Keep reading</h2><a class="date" href="/blog">All articles</a></div><div class="tiles" style="margin-bottom:0">${rel.map(r => tile(r)).join("")}</div></section>
<section class="wrap"><div class="cta"><h2>An AI you <span class="grad">can trust.</span></h2><p>Vesper puts the best free AI models in one private app, with no account. On Windows, it runs models on your own PC.</p><div class="row"><a class="btn w" href="/vesper">Explore Vesper</a><a class="btn g" href="https://vesper.nodefolds.com" rel="noopener">Open in browser</a></div></div></section>
</main>
<script>document.getElementById("copy").onclick=e=>{navigator.clipboard.writeText(location.origin+location.pathname).then(()=>{e.target.textContent="Link copied";setTimeout(()=>e.target.textContent="Copy link",1800)})};</script>
` + foot;
  writeFileSync(join(SITE, "blog", p.slug + ".html"), html);
}

// index
const [feat, ...rest] = posts;
const idx = head({ title: "Blog · Node Folds", description: "Ideas, guides and news from Node Folds: private AI, running models on your own computer, and tools that give one person the power of a team.", canonical: ORIGIN + "/blog", image: og(feat), type: "website",
  extra: ld({ "@context": "https://schema.org", "@type": "Blog", name: "Node Folds Blog", url: ORIGIN + "/blog", description: "Ideas, guides and news from Node Folds.", publisher: ORG, blogPost: posts.map(p => ({ "@type": "BlogPosting", headline: p.title, url: url(p), datePublished: p.date, image: og(p) })) }) + "\n" }) +
`<main>
<section class="bhero"><div class="wrap"><p class="eyebrow">Node Folds Blog</p><h1>Ideas, guides and <span class="grad">news.</span></h1><p>How we think about private AI, and practical guides you can use whether or not you ever open one of our apps.</p></div></section>
<div class="wrap">
<a class="feature" href="/blog/${feat.slug}"><div class="fimg"><img src="${cover(feat)}" alt="${esc(feat.alt)}" width="1200" height="630" fetchpriority="high"></div><div class="ftxt"><span class="cat">${esc(feat.category)}</span><h2>${esc(feat.title)}</h2><p>${esc(feat.dek)}</p><span class="date"><time datetime="${feat.date}">${fmt(feat.date)}</time> · ${minutes(feat)} min read</span></div></a>
<div class="sec-h"><h2>Latest articles</h2><a class="date" href="/blog/feed.xml">RSS feed</a></div>
<div class="tiles">${rest.map(p => tile(p)).join("")}</div>
</div>
</main>
` + foot;
writeFileSync(join(SITE, "blog.html"), idx);

// RSS
const rfc = d => new Date(d + "T12:00:00Z").toUTCString();
writeFileSync(join(SITE, "blog", "feed.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Node Folds Blog</title>
<link>${ORIGIN}/blog</link>
<atom:link href="${ORIGIN}/blog/feed.xml" rel="self" type="application/rss+xml"/>
<description>Ideas, guides and news from Node Folds.</description>
<language>en</language>
<lastBuildDate>${rfc(posts.map(p => p.updated || p.date).sort().pop())}</lastBuildDate>
${posts.map(p => `<item><title>${esc(p.title)}</title><link>${url(p)}</link><guid>${url(p)}</guid><pubDate>${rfc(p.date)}</pubDate><category>${esc(p.category)}</category><description>${esc(p.description)}</description></item>`).join("\n")}
</channel>
</rss>
`);

// sitemap
const latest = posts.map(p => p.updated || p.date).sort().pop();
const pages = [["/", latest], ["/vesper"], ["/blog", latest], ...posts.map(p => ["/blog/" + p.slug, p.updated || p.date]), ["/support"], ["/contact"], ["/privacy"], ["/terms"]];
writeFileSync(join(SITE, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([u, d]) => `  <url><loc>${ORIGIN}${u === "/" ? "/" : u}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);

// homepage block
const home = join(SITE, "index.html");
const H = readFileSync(home, "utf8"), A = "<!-- blog:start -->", B = "<!-- blog:end -->";
if (H.includes(A) && H.includes(B)) {
  const block = `${A}
<section class="posts" id="blog"><div class="wrap">
  <div class="eyebrow rv">From the blog</div>
  <h2 class="rv">Ideas worth<br>reading.</h2>
  <p class="sub rv">How we think about private AI, and guides you can use today.</p>
  <div class="pposts">${posts.slice(0, 3).map(p => `<a class="ppost rv" href="blog/${p.slug}"><div class="pimg"><img src="img/blog/${p.slug}.webp" alt="${esc(p.alt)}" width="1200" height="630" loading="lazy"></div><span class="when">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.dek)}</p></a>`).join("")}</div>
  <div class="ctas rv" style="margin-top:34px;justify-content:flex-start"><a class="btn g" href="blog">Read the blog</a></div>
</div></section>
${B}`;
  writeFileSync(home, H.slice(0, H.indexOf(A)) + block + H.slice(H.indexOf(B) + B.length));
}
for (const p of posts) if (!existsSync(join(SITE, "img", "blog", p.slug + ".webp"))) console.warn("Missing cover: run node design/blog/covers.mjs (" + p.slug + ")");
console.log("Built " + posts.length + " articles, blog index, feed and sitemap.");
