# QA master checklist

`[x]` means that a test for it ran and passed on the final build. `[ ]` means open, with the reason.

## 1. Data
- [x] MongoDB, transactional saves, indexes at the first start, ownership
- [x] Uploaded images in S3 compatible storage
- [x] Separate databases for Preview and Production are enforced
- [x] Recovery copy in the browser, lasting error banner, Try again, Save as new email, Restore
- [x] Ten minute and redeployment test
- [x] Backup and restore with `mongodump`
- [ ] The same on the hosted site. It needs a database first

## 2. Report issues
- [x] P0: 1 to 3
- [x] P1: 4 to 13, at 390, 768, 1024 and 1385 px where size matters
- [x] P2: 14 to 27
- [x] P3: 28

## 3. Pages
- [x] Overview: recent emails, steps, templates, collections, quick create
- [x] Emails: All, Drafts, Scheduled, Sent, Trash, search, sort, collection filter, rename, duplicate, delete, undo, restore
- [x] Templates: 50 (30 free, 20 premium), categories, search, favorites, my templates, preview, use. Each one opens in the editor
- [x] Collections: empty ones, emails, images, brand kit, new email inside, rename, remove
- [x] Brand kit: logos, eight colors, type, buttons, footer, design tokens, live preview
- [x] Saved blocks: save, linked or copied, update everywhere, unlink, where it is linked, duplicate, rename, delete
- [x] Assets: images, icons, illustrations, logos, GIFs, uploads, folders, search, alt text, where it is used
- [x] Campaigns: platform, email, audience, sender, preview, review, approval, schedule, send, status, rates
- [x] Connections: honest states, keys never shown again, sending domain check
- [x] Old addresses redirect

## 4. Editor
- [x] Drag from the panel, on the canvas and in Layers, layouts, inline text and buttons
- [x] Images: upload, crop, adjust, replace. Colors, type, spacing, stroke, opacity, effects
- [x] Hidden on phone or desktop, undo, redo, autosave, versions, template replacement, export
- [x] Keyboard only

## 5. Checks and AI
- [x] Checklist: size, alt text, links, placeholders, sample numbers, unsubscribe, sender, image addresses, contrast
- [x] Broken links are found on request and before a campaign
- [x] AI: before and after, apply, reject, undo, actions beside the fields, new numbers are pointed out
- [ ] A real Gemini, OpenAI, Anthropic or Ollama answer. Tested against stand-ins only

## 6. Test emails
- [x] Only the confirmed address of the account, [Test] in the subject, daily limit, sample values, real states, honest message when it is not set up
- [ ] A real delivery. It needs `MAIL_KEY` and a verified `MAIL_FROM`

## 7. Export
- [x] HTML, MJML, text, JSON, ZIP, Figma, tokens and Framer for all 50 templates
- [x] No dead unsubscribe tag, no local image address, the files match the document
- [ ] Real Gmail, Outlook and Apple Mail. The browser cannot prove this

## 8. Accessibility
- [x] axe, WCAG 2.2 AA, every page on desktop and phone, no exceptions
- [x] Keyboard, focus, dialogs
- [ ] A person with a screen reader

## 9. Release
- [x] Production build, type check, full test suite, search for secrets
- [ ] Sound review: 0 of 321 approved. It blocks production by design
