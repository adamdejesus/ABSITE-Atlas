# ABSITE Mnemonic Atlas

Learn the pattern. Recall the exception.

Independent surgical education resource in development. This repository has been initialized for the maintainable Atlas source package; the full application and content are not yet installed. The educational material requires owner review before public release and is not a substitute for clinical judgment.

## Deployment

Upload the extracted source package at the repository root, preserving `build.py`, `src/`, `content/`, `site/`, and `.github/`. The source package includes the complete maintenance guide, which replaces this bootstrap README.

Connect this repository to Netlify with production branch `main`, build command `python3 build.py`, and publish directory `dist`. The CMS uses GitHub authorization and requires separate OAuth setup. Never commit credentials or patient-identifying information.
