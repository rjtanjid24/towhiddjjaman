# towhiddjjaman.com

Static site for GitHub Pages. No build step.

## Add your own files
Copy these from your current repository into this folder (same level as index.html). Names are case-sensitive:
`hero_image.jpg`, `G_Img_01.jpg` to `G_Img_05.jpg`.
The portrait is `assets/img/portrait.jpg` (taken from the CV). To change it, replace that file (4:5 ratio, about 800 x 1000).

## Editing
- Photos and videos: `assets/js/data.js` (used by both languages).
- Text: `index.html` (English) and `bn/index.html` (Bangla). Change both.
- After editing text, update `lastmod` in `sitemap.xml`.

## Publish
1. In GitHub account settings, Pages: verify towhiddjjaman.com (add the TXT record GitHub shows). Keep that record.
2. Upload the contents of this folder to the root of the publishing branch, including `.nojekyll`, `.gitignore`, `CNAME` and `.well-known/`.
3. Repository Settings, Pages: deploy from that branch, root folder. Set the custom domain to towhiddjjaman.com.
4. DNS: A records for the apex to 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153.
   Optional AAAA: 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153.
   CNAME for www to YOUR-USERNAME.github.io. Do not use wildcard (*) records. Remove conflicting old records.
5. When available, turn on Enforce HTTPS.
If you deploy with a custom GitHub Actions workflow, the CNAME file is ignored; set the domain in Settings.
The site uses root paths, so open it through the domain or a local server (`python3 -m http.server`), not by double-clicking.

## Security checklist
- Turn on two-factor authentication for GitHub, the domain registrar and email. Turn on registrar domain lock and auto-renew.
- Never commit CVs, ID documents, passwords or API keys. The repository and its history may be public. `.gitignore` does not remove files already committed, and does not cover web uploads.
- Limit who has write access and protect the publishing branch.
- Renew the `Expires` date in `.well-known/security.txt` before 1 November 2027.

## What the page already does, and its limits
- A Content Security Policy (meta tag) limits scripts to this site. If you add analytics or another outside service, update the policy.
- Fonts are hosted locally. Videos use youtube-nocookie.com and the player loads only on click.
- Outside requests still happen: YouTube thumbnails, video titles from noembed.com (only when titles in data.js are empty) and the community background from Unsplash.
- GitHub Pages does not let you set custom HTTP headers, and `frame-ancestors` does not work in a meta tag. For clickjacking and other security headers, put a service that can add headers (for example Cloudflare) in front of the site.

## After launch
Add the domain to Google Search Console, submit sitemap.xml, run the Rich Results Test and PageSpeed Insights, and check link previews with Facebook Sharing Debugger and LinkedIn Post Inspector.
