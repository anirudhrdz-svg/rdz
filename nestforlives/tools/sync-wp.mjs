// Pull published journal posts from the existing WordPress (/cms) REST API — read-only.
// WordPress stays the CMS: write in WordPress, run this, rebuild. Post HTML (including any
// Gutenberg block markup, inline styles and scripts) is stored untouched in data/wp/posts.json.
import fs from "node:fs";
const API = process.env.WP_API || "https://nestforlives.com/cms/wp-json/wp/v2";
const fields = "id,slug,date,modified,title,excerpt,content,categories,featured_media,author";
const r = await fetch(`${API}/posts?per_page=100&status=publish&_fields=${fields}`);
if (!r.ok) throw new Error("WordPress API " + r.status);
const posts = await r.json();
const cats = await (await fetch(`${API}/categories?per_page=100&_fields=id,slug,name`)).json();
fs.writeFileSync(new URL("../data/wp/posts.json", import.meta.url), JSON.stringify(posts, null, 1));
fs.writeFileSync(new URL("../data/wp/categories.json", import.meta.url), JSON.stringify(cats, null, 1));
console.log(`Synced ${posts.length} posts:`, posts.map((p) => p.slug).join(", "));
