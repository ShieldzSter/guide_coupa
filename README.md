# Coupa End-User Guide

This is a static HTML5 user guide for employees who use Coupa for purchasing, approvals, receiving, invoices, expenses, supplier requests, and troubleshooting.

## Files

- `index.html` - the full guide content.
- `styles.css` - responsive styling and print layout.
- `app.js` - search, checklist persistence, theme toggle, expand/collapse, and print behavior.
- `assets/*.png` - generated workflow and section illustrations.
- `.nojekyll` - tells GitHub Pages to serve the files directly.

## Publish on GitHub Pages

1. Create a GitHub repository, such as `coupa-user-guide`.
2. Add all files in this folder to the repository.
3. Commit to the `main` branch.
4. In GitHub, open **Settings > Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch `main` and folder `/root`.
7. Save and wait for GitHub to publish the site.

Your site will usually be available at:

```text
https://<your-github-username>.github.io/<repo-name>/
```

## Customize before internal use

Replace generic guidance with your company's:

- Coupa URL and SSO instructions.
- Procurement, AP, IT, expense, and supplier support contacts.
- Policy links and approval thresholds.
- Sanitized screenshots.
- Exact field names and menu names from your Coupa configuration.
- Supplier onboarding and bank-change controls.

This guide is not affiliated with Coupa. It was written from public research and should be validated against your company's Coupa configuration before being treated as official training.
