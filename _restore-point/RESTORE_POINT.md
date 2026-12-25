# RESTORE POINT — ek platform karne se pehle

**Date:** 2026-12-25
**Kis liye:** B.Tech wali building jab alag platform par thi aur certificates alag building mein the, us version ke liye.

| File | Kya hai |
|---|---|
| `RESTORE-POINT_2026-12-25_before-one-platform.zip` | `src/portfolio3d`, `src/App.js`, `public/index.html` aur `build` (52 files) |
| `campus.before-one-platform.js` | purani certificates wali building ki file, ab use nahi hoti (zip mein bhi hai) |

### Wapas lane ka tareeka

```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
tar -xf _restore-point\RESTORE-POINT_2026-12-25_before-one-platform.zip
```

`src/portfolio3d/world/districts/university.js` nayi file hai, wapas jaane par use delete kar sakte ho; purana code use nahi karta.

---

# RESTORE POINT — simple university se pehle

**Date:** 2026-12-24
**Kis liye:** B.Tech mein saal-wise manzilein hatakar simple university building lagane se theek pehle.

| File | Kya hai |
|---|---|
| `RESTORE-POINT_2026-12-24_before-university.zip` | `src/portfolio3d`, `src/App.js`, `public/index.html` aur `build` (52 files) |

### Wapas lane ka tareeka

```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
tar -xf _restore-point\RESTORE-POINT_2026-12-24_before-university.zip
```

---

# RESTORE POINT — naye naam se pehle

**Date:** 2026-12-24
**Kis liye:** pehli screen par naam badalne se theek pehle (jab naam khidkiyon wali buildings se bana tha).

| File | Kya hai |
|---|---|
| `RESTORE-POINT_2026-12-24_before-name.zip` | `src/portfolio3d`, `src/App.js`, `public/index.html` aur `build` (51 files) |

### Wapas lane ka tareeka

```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
tar -xf _restore-point\RESTORE-POINT_2026-12-24_before-name.zip
```

`src/portfolio3d/world/square.js` nayi file hai, wapas jaane par use delete kar sakte ho; purana code use nahi karta.

---

# RESTORE POINT — B.Tech campus se pehle

**Date:** 2026-12-24
**Kis liye:** 3D portfolio, B.Tech ka alag campus judne se theek pehle.

| File | Kya hai |
|---|---|
| `RESTORE-POINT_2026-12-24_before-btech.zip` | `src/portfolio3d`, `src/App.js`, `public/index.html` aur `build` (50 files) |

### Wapas lane ka tareeka

```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
tar -xf _restore-point\RESTORE-POINT_2026-12-24_before-btech.zip
```

Isse purani files wapas aa jaati hain. `src/portfolio3d/world/districts/btech.js` naam ki nayi file bach jaati hai, use delete kar sakte ho; purana code use nahi karta.

---

# RESTORE POINT — 3D portfolio se pehle

**Date:** 2026-12-23
**Kis liye:** 3D version lagane se theek pehle ki poori site (source + public + build).

| File / folder | Kya hai |
|---|---|
| `RESTORE-POINT_2026-12-23_before-3d.zip` | `node_modules` aur `.git` chhodkar poora project (32 files) |
| `App.before-3d.js` | purani `src/App.js` |
| `build_before-3d/` | purani site ka taiyaar build, seedha Netlify par daal sakte ho |

### Purana design wapas lane ke tareeke

1) **Sabse tez:** purana component abhi bhi `src/component/RohitPortfolio.jsx` mein hai, bas `App.js` wapas rakhni hai:

```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
copy /Y _restore-point\App.before-3d.js src\App.js
```

2) **Sirf live site wapas chahiye:** `_restore-point\build_before-3d` folder Netlify par upload kar do.

3) **Poora project us din jaisa:**

```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
tar -xf _restore-point\RESTORE-POINT_2026-12-23_before-3d.zip
```

3D version ki saari files `src/portfolio3d/` mein hain, aur koi purani file us folder par depend nahi karti.

---

# RESTORE POINT — v1 (original)

**Date:** 2026-09-12
**Kis liye:** Portfolio ke visual redesign se pehle ka poora snapshot. Jab bhi wapas isi state par
aana ho, neeche diye 3 tareekon me se koi bhi ek use kar lo.

---

## Snapshot me kya hai

```
.gitignore           package.json         tailwind.config.js
README.md            convert.js           updateImports.js
public/index.html    public/robots.txt    public/sitemap.xml
src/App.js           src/index.js         src/index.css
src/component/RohitPortfolio.jsx      (58,309 bytes)  <-- main file
src/component/ScrollToTopButton.jsx
src/data/prodData.js
src/utils/cookies.js
```

`node_modules/`, `build/`, `public/01_Homepage.json` (1.6 MB) aur `public/*.png|ico`
snapshot me nahi hain — wo `npm install` / repo se hi wapas aa jate hain.

---

## Revert karne ke 3 tareeke

### 1) Sabse tez — sirf ek file wapas (99% cases me yahi kaafi hai)
Redesign sirf `src/component/` + `src/index.css` ko touch karta hai. Original component
`RohitPortfolio.v1-original.jsx` naam se isi folder me rakhi hai:

```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
copy /Y _restore-point\RohitPortfolio.v1-original.jsx src\component\RohitPortfolio.jsx
```

Phir `src/App.js` me import line check kar lo — usme `./component/RohitPortfolio` hi hona chahiye.

### 2) Poora snapshot unzip karke
```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
tar -xf _restore-point\RESTORE-POINT_2026-09-12_v1-original.zip
```
(Windows 10/11 ka built-in `tar` zip bhi khol leta hai. Ya zip par right-click -> Extract Here
-> overwrite yes.)

### 3) Git tag (recommended — sabse clean)
Ye folder already ek git repo hai. Redesign shuru karne se **pehle** ye 3 command chala do,
taaki ek proper commit + tag ban jaye:

```bat
cd D:\Rohit\Portfolio\Portfolio_React_Rohit
git add -A
git commit -m "checkpoint: portfolio v1 before redesign"
git tag v1-before-redesign
```

Baad me kabhi bhi wapas aane ke liye:

```bat
git checkout v1-before-redesign -- .      :: sirf files wapas, history safe
```
ya poori tarah:
```bat
git reset --hard v1-before-redesign
```

Redesign ke baad naya commit alag banega, isliye dono versions saath rahenge:
```bat
git log --oneline --decorate
```

---

## v1 ka current state (reference)

- Single-file React component: `RohitPortfolio.jsx` — `DATA` object + `CSS` template string + JSX
- Three.js + GSAP **CDN se** load hote hain (`cdnjs.cloudflare.com`) — offline chalane par
  background 3D nahi aata. `three` aur `gsap` package.json me already installed hain.
- Dark theme, accent `#0ea5e9` (sky blue), fonts Outfit + JetBrains Mono
- Sections: about, skills, experience, projects, certifications, education, contact
- Sidebar 390px fixed + scrolling main column, top pe marquee ticker, custom cursor
- Content: "Frontend Developer", "2+ years", email `rohitrathaur72@gmail.com`
