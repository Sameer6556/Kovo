# Kovo server

Express API with MongoDB. The React client is in the folder above.

## Run it

```bash
npm install
cp .env.example .env
npm run dev
```

Fill in `.env` before the last step; the comments in `.env.example` explain every value. The server listens on
http://localhost:4000 unless `PORT` says otherwise.

A new database has no course categories, and instructors need them to create courses. Add them once with
`node utils/seedCategories.js` (more in [README_CATEGORIES.md](README_CATEGORIES.md)).

## Folders

| Folder | What it holds |
|---|---|
| `routes/` | the URLs of the API and who may call them |
| `controllers/` | what each URL does |
| `middleware/` | login check and the student, instructor and admin roles |
| `models/` | the MongoDB collections |
| `config/` | database, Cloudinary and Razorpay connections |
| `mail/` | email templates |
| `utils/` | image upload, sending mail, category scripts |

## API

All URLs start with `/api/v1`:

| Prefix | Routes file | For |
|---|---|---|
| `/auth` | `routes/user.js` | sign up, OTP, log in, passwords |
| `/profile` | `routes/profile.js` | profile, enrolled courses, instructor dashboard |
| `/course` | `routes/Course.js` | courses, sections, lectures, categories, ratings, progress |
| `/payment` | `routes/Payments.js` | Razorpay orders and their verification |
| `/reach` | `routes/Contact.js` | contact form |
