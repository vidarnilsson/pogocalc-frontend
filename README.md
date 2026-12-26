# pogocalc-frontend

The setup guide page for Pogocalc, built with [Vite](https://vite.dev),
[Tailwind CSS](https://tailwindcss.com) and [daisyUI](https://daisyui.com).
It is plain HTML and a little JavaScript, with no framework.

    index.html     the page
    src/style.css  Tailwind, the daisyUI theme and the page's own CSS
    src/main.js    the swipeable guide
    media/         screenshots, the reply image and the demo video
    public/        files served as they are: robots.txt, sitemap.xml, og.png

Needs Node and npm. Install once:

    npm install

## Develop

    npm run dev

Open the address it prints (http://localhost:5173). The page reloads when you
save a file.

## Build and publish

    npm run build

This writes the finished site to `dist/`: one small CSS file, the script, and
the images and video with a hash in their names so browsers can cache them. Upload
the contents of `dist/` to any static host, for example Cloudflare Pages, with
`index.html` at the top. `npm run preview` serves `dist/` locally to check it.

## Image and Kubernetes

Pushes to `main` publish `ghcr.io/vidarnilsson/pogocalc-frontend` tagged
`sha-<commit>` and `latest`. The workflow then commits the `sha-` tag to
`chart/values.yaml` in
[pogocalc-deploy](https://github.com/vidarnilsson/pogocalc-deploy), so Argo CD
deploys it once `frontend.enabled` is on there. It needs the secret
`DEPLOY_REPO_KEY`, a deploy key with write access to that repo. To roll back,
revert that commit there.

## Docker and Cloudflare Tunnel

    cp .env.example .env     # then put the tunnel token in .env
    docker compose up -d --build

`web` is nginx serving the built site (it builds the page inside the image, so
Node isn't needed on the server). It also listens on http://127.0.0.1:8090 on
this machine only. `cloudflared` connects it to the internet through a tunnel, so
no port is opened to the world.

In the Cloudflare dashboard (Zero Trust, Networks, Tunnels), make a tunnel for this
site, copy its token into `.env`, and under Public Hostname point the site's
domain at `http://web:8080`. This is a separate tunnel from the backend's, because
the two Compose stacks don't share a network.

To update after a change: `docker compose up -d --build`. To try the site without
the tunnel: `TUNNEL_TOKEN=x docker compose up -d web`.

nginx sets a strict Content-Security-Policy (`security-headers.conf`). If you add
a script, font or image from another site, allow that host there. It already allows
Cloudflare Web Analytics (`static.cloudflareinsights.com` for the script,
`cloudflareinsights.com` for the report); Cloudflare adds the script to the page, it isn't in
`index.html`.

## Notes

- The light theme is daisyUI's `corporate`, and the dark one is `pogocalc-dark`,
  both set in `src/style.css`. The page follows the phone's light or dark setting
  on its own, with no toggle. To change the dark colours, edit the `pogocalc-dark`
  block. Tailwind's `dark:` classes also follow the phone's setting.
- The font is Inter, from the `@fontsource-variable/inter` package and served from
  this site, so visitors make no request to a font host. Only the Latin subset is
  included. To change the font, replace the `@font-face` and `--font-sans` in
  `src/style.css`, and the `preload` link in `index.html`.
- Sections fade in as they scroll into view (`.reveal` in `index.html`, the code in
  `src/main.js`). It is switched off for visitors who ask for reduced motion.
- The built CSS is about 8 KB compressed.
- `media/shortcut-qr.svg` is the QR code shown next to "Get the Shortcut" on
  computers with a mouse. If the Shortcut link changes, update it in
  `scripts/qr.mjs` and in the two buttons in `index.html`, then run `npm run qr`.
- `media/logo.svg` is the logo (the wordmark icon and the browser tab icon).
  `media/apple-touch-icon.png` is the same logo as a 180 px square without rounded
  corners, for the iPhone home screen; make a new one if the logo changes.
- For search engines and link previews, `index.html` has the title, the
  description, the canonical URL, the Open Graph tags and the site name as
  JSON-LD. They, `public/robots.txt` and `public/sitemap.xml` name
  `https://pogocalc.app`, so change them all if the domain changes. Cloudflare
  may add its own rules to `robots.txt`.
- `public/og.png` is the image shown when the link is shared: a 1200×630
  screenshot of a reply, blurred towards the bottom. If you replace it, keep that
  size, strip its metadata and update `og:image:alt` in `index.html`.
- The red rings in the setup carousel are drawn on top of `media/s1.jpg`–`s5.jpg`.
  Each ring's position is set by `--x`, `--y`, `--w` and `--h` on its `.tap`
  element in `index.html`, as percentages of the 420×912 screenshot. If you replace
  a screenshot, measure the row again and update those four values.
- The page uses the WebP images in `media/` (`demo.webp` is the video poster). The
  `.jpg` files next to them are the originals; they aren't used by the page or the
  build. To update an image, replace the `.jpg` and make a new WebP from it, e.g.
  `ffmpeg -i media/s1.jpg -c:v libwebp -quality 82 media/s1.webp`.
- `media/demo.mp4` is the screen recording made with H.264, 30 fps, no audio. The
  bottom of the screen is blurred because the game's info box there shows where the
  Pokémon was caught. The blur is full strength from y=1400 down and fades out over the 50 px above it
  (a smoothstep alpha ramp), so there is no hard edge. The fade starts just under the
  IV bars card (which ends at about y=1344 in the longest clip) and must not reach it:
  `ffmpeg -i in.mov -t 31.15 -an -filter_complex "[0:v]fps=30,split[a][b];[b]crop=720:214:0:1350,gblur=sigma=22:steps=3,format=yuva420p,geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*pow(clip(Y/50,0,1),2)*(3-2*clip(Y/50,0,1))'[bl];[a][bl]overlay=0:1350,format=yuv420p" -c:v libx264 -preset veryslow -crf 30 -movflags +faststart media/demo.mp4`.
  VP9/AV1 (WebM) came out larger at the same quality, so there is no WebM. The
  poster `demo.webp` is the video's first frame:
  `ffmpeg -i media/demo.mp4 -frames:v 1 -c:v libwebp -quality 82 media/demo.webp`.
