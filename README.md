# Joel Joseph K B — Research Portfolio

This is my academic portfolio. I studied Life Sciences with a minor in Computer Sciences at the National Institute of Science Education and Research (NISER), Bhubaneswar. The site brings together my research projects, publications, education, and awards.

[Visit my portfolio](https://joel-joseph-kb.github.io/).

## My research

I’m interested in antimicrobial resistance, bacterial quorum sensing, and computational biology. My master’s research explored inhibitors of MarA, a regulator associated with multidrug resistance, and gene deletion strategies in clinical isolates of *Klebsiella pneumoniae*. I also co-authored work on predicting fluorescent protein oligomeric states with Mamba, published in the 2025 Northern Lights Deep Learning Conference proceedings. [Read the paper](https://proceedings.mlr.press/v265/rajeev25a.html).

## About the site

The design draws on my research. As you scroll, a 3D particle field gathers into a bacterial colony in Research, then folds into a protein around a small molecule in Publications. A small illustrated bacterium follows the cursor. The site opens in dark mode and includes a gray-and-navy light theme. Both themes use my original portrait with different backgrounds and grading.

The site runs entirely in the browser. It uses React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Three.js through React Three Fiber. I host the built site on GitHub Pages.

### Letterboxd diary

The local dev server refreshes the six latest watches at startup and hourly with Python 3.10+.
Run `python scripts/letterboxd.py` to refresh manually. The saved diary works offline.
On GitHub, the Letterboxd workflow checks hourly and commits changed entries to
`src/watches.json`. It needs Actions enabled and permission to push to main.
The published site reads that file from GitHub on load and hourly, so new films
do not need a site rebuild. Publish the updated portfolio once to install the section.

## Use this site for your own portfolio

If you like how this site is built, feel free to use the code and layout as a starting point for your own portfolio. Replace my photo, academic details, and links with your own.

### Run it locally

Use Node.js 22.12 or newer on the 22.x line, or a newer supported LTS release. The project uses npm and includes a lockfile.

1. Start from your own copy of this repository. Use **Use this template** if GitHub shows it, or download the source and put it in a repository you own.
2. Clone your copy and install the locked dependencies.

   ```sh
   git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   cd YOUR-REPOSITORY
   npm ci
   npm run dev
   ```

3. Open the **Local** URL printed by Vite. It is normally `http://localhost:5173/`. Edits to the React components and CSS appear in the running preview.

If Windows PowerShell blocks the npm script shim, use `npm.cmd` in place of `npm` in these commands.

### Update the content

The content lives in React components. Start with the name, institution, profile links, and portrait, then update the other sections.

| What to change | Where to change it |
| --- | --- |
| Browser tab title and font links | [index.html](index.html) |
| Name, introductory text, rotating research topics, portrait, and profile links | [Hero.tsx](src/components/Hero.tsx) |
| Navigation initials, labels, and section links | [Navbar.tsx](src/components/Navbar.tsx) |
| Biography, degrees, institutions, and education dates | [About.tsx](src/components/About.tsx) |
| Research project titles, dates, tags, and expandable descriptions | [Research.tsx](src/components/Research.tsx) |
| Authors, titles, publication status, and paper links | [Publications.tsx](src/components/Publications.tsx) |
| Skills, coursework, languages, and interests | [Skills.tsx](src/components/Skills.tsx) |
| Fellowships, awards, and exam qualifications | [Awards.tsx](src/components/Awards.tsx) |
| Footer name, profile links, and email | [Footer.tsx](src/components/Footer.tsx) |
| Section order and which components appear on the page | [App.tsx](src/App.tsx) |
| Colors, card transparency, portrait treatments, and cursor halo | [index.css](src/index.css) |

If you rename a section ID, update the matching hash links in the navbar and homepage. The scroll scene also uses the `research` and `publications` IDs as trigger points. The email link opens the visitor’s mail app and requires no form service or backend.

### Replace the portrait and mascot

- **Portrait.** Replace [joel-portrait.jpg](public/images/joel-portrait.jpg) with your own photo or change the URL and alternative text in `Hero.tsx`. Preview the circular crop on a narrow screen as well as a wide one.
- **Light-mode portrait.** A CSS grayscale filter and a separate alpha mask reveal a [molecular backdrop](public/images/portrait-molecular-background.jpg) behind my portrait in light mode. The included [mask](public/images/joel-portrait-mask.png) is specific to my photo. For a new portrait, remove the `mask` declaration in the light-mode portrait rule to keep your own background, or supply a transparent PNG mask with the same dimensions and alignment as your photo. Keep the photo and mask centered with matching cover sizing.
- **Cursor mascot.** Replace [cursor-bacterium.png](public/images/cursor-bacterium.png) with your own transparent image, and update the path in `CursorGlow.tsx` if the filename changes. If you change its display size, adjust the CSS width and the cursor offset so the mascot stays clear of the pointer.

### Customize the theme and animation

- `src/index.css` defines the dark palette on the default root and the light palette under `html[data-theme='light']`. Start with the page background, headings, accent colors, and card background. Test text against both the page and the translucent cards.
- Dark mode is the default. The navigation toggle stores the visitor’s choice in `localStorage` for this site. Clear the `portfolio-theme` key when testing a first visit.
- [ParticleBackground.tsx](src/components/ParticleBackground.tsx) controls the 3D scene. The particles form a bacterial colony as Research comes into view, then a stylized protein and small molecule near Publications. The shapes are illustrative. Adjust `cellCount` and `pointsPerCell` to change density, and check performance on a lower-powered device if you increase them.
- The particle field and mouse follower respect the visitor’s reduced-motion preference. The mascot hides during touch input. To remove either effect entirely, remove its component from `App.tsx`.

### Build for production

```sh
npm run build
npm run preview
```

Open the preview URL printed by Vite and test the built site before publishing. The build output is in `dist/`. The page's JavaScript and CSS are inlined into `dist/index.html` by the single-file plugin, and the images are copied into `dist/images/`. Publish the entire `dist/` directory.

Run the TypeScript check separately from Vite.

```sh
npx tsc --noEmit
```

### Publish on GitHub Pages

The simplest setup is a repository named `YOUR-USERNAME.github.io`, which gives the portfolio a root URL at `https://YOUR-USERNAME.github.io/`. Keep the editable source on `main` and the generated website on `gh-pages`.

1. Push your personalized source to your repository.
2. Build the site and publish the output branch. The command below uses the [gh-pages CLI](https://github.com/tschaub/gh-pages) and pushes to the current repository’s `origin`. Check `git remote -v` first to make sure `origin` is your own repository.

   ```sh
   npm run build
   npx --yes gh-pages -d dist
   ```

3. In the repository’s **Settings → Pages**, select **Deploy from a branch**, choose `gh-pages` and `/ (root)`, then save. GitHub displays the Pages URL after deployment. See [GitHub’s publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) for details.
4. Repeat the build and publish commands after changing the site. Pushing source to `main` alone does not update a branch-based Pages deployment.

#### Hosting under a project URL

If the site lives at `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`, set Vite’s [base path](https://vite.dev/guide/static-deploy.html#github-pages) to `'/YOUR-REPOSITORY/'` in `vite.config.ts`. Update the raw image `src` paths in `Hero.tsx` and `CursorGlow.tsx` to use that prefix too. The leading `/images/` in those JSX strings otherwise points to the domain root. Leave the processed CSS image URLs in `src/index.css` with the rest of the stylesheet so Vite can apply the build base. In the production preview, open the prefixed site URL, toggle light mode, and verify that the portrait, mask, backdrop, and cursor image all load.

Other static hosts can serve `dist/` directly. Use `npm run build` as the build command and `dist` as the publish directory.

### Before sharing your copy

- Review the homepage, research entries, and footer for any of my personal details that should be replaced.
- Use your own portrait and images you have permission to publish.
- Test mobile navigation, both color themes, reduced motion, paper links, and email links.
- If you want GitHub to show **Use this template** on your own repository, enable **Template repository** in its settings. See [GitHub’s template repository guide](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository).
