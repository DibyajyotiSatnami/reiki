# Reiki Technique website

New custom-coded website for **Reiki Technique / Rupanjali's Reiki Clinic, Jorhat**. It replaces the old WordPress site (reikitechnique.com).

The site is data-driven: every page is built in the browser from the files in `data/`. To change content, edit one data file; you never have to touch the HTML.

## Pages

| Page | File | What it shows |
|---|---|---|
| Home | `index.html` | Hero, what is Reiki, courses, student stories, latest articles |
| About | `about.html` | About Rupanjali Satnami |
| Courses | `courses.html` | All courses, with type filter and search |
| Course | `course.html?id=…` | One course: syllabus, details, WhatsApp enquiry form, student stories |
| Articles | `articles.html` | English & Assamese articles, with language filter and search |
| Article | `article.html?id=…` | One article, with previous/next links |
| Gallery | `gallery.html` | Seminar photos and crystals, with a lightbox |
| Contact | `contact.html` | Phones, WhatsApp, email, map link, and a message form (WhatsApp or email) |

## Admin panel (easiest way to edit)

Open **https://dibyajyotisatnami.github.io/reiki/admin.html**. From there you can edit courses (fees, next batch,
syllabus, pictures), articles, student stories, gallery photos and contact details, without touching code.
Each save is a commit to this repository; the live site updates about a minute later.

To sign in you need a GitHub access token (one-time setup):

1. On GitHub go to *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*.
2. *Repository access*: **Only select repositories** → `reiki`.
3. *Permissions → Repository permissions → Contents*: **Read and write**. Nothing else is needed.
4. Generate, copy the token and paste it into the admin page.

Treat the token like a password: anyone who has it can change the website. Tick "Remember me" only on your own
device. If it is ever leaked, delete it on GitHub and make a new one.

## Editing content by hand

| To change… | Edit |
|---|---|
| Phone numbers, WhatsApp number, email, address, Facebook link | `data/site.js` |
| Gallery photos | `data/gallery.js` |
| Courses (add a course, fees, next batch date, syllabus) | `data/courses.js` |
| Articles | `data/articles.js` |
| Student stories | `data/testimonials.js` |
| Colours and layout | `css/style.css` |

Each data file has instructions at the top. For example, to show a fee and the next batch date on a course, add
`"fee": "₹3,000", "nextBatch": "12 January 2027",` to that course in `data/courses.js`.

Images are in `images/`; they all come from the old site's UpdraftPlus backup.

## Viewing it on your computer

Open `index.html` in a browser; it works straight from the folder.

## Putting it online (free)

- **GitHub Pages:** in the repository go to *Settings → Pages*, choose the branch, folder `/ (root)`, and save.
- **Netlify:** drag this folder onto <https://app.netlify.com/drop>.

Either one can then use your own domain name.
