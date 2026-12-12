# fashionball.com

Standalone static landing page for **FASHIONBALL** — *Fashion × Machine Learning*.

Zero build step, single self-contained `index.html` with inline CSS and minimal vanilla JavaScript.

## GitHub Pages Setup

1. Create a GitHub repository named `fashionball.com` and push the `main` branch:
   ```bash
   git remote add origin https://github.com/<your-username>/fashionball.com.git
   git push -u origin main
   ```
2. In the repository **Settings → Pages**:
   - **Source**: Deploy from a branch
   - **Branch**: `main` / `/ (root)`
   - **Custom domain**: `fashionball.com` (read automatically from `CNAME`)
   - Enable **Enforce HTTPS** once DNS propagation completes.
3. Point `fashionball.com` DNS apex (`A`/`AAAA`) records to GitHub Pages (and optional `www` `CNAME` to `<your-username>.github.io`).
