---
'@emilirgi/ui': minor
---

Forms that post without the page's script:

- **FileUpload** with `name`: until the script runs, the field is the browser's own file input,
  labelled, with `accept` and `required` as given, so the form posts its one file. Once the script
  runs, the same input hides and the drop zone shows; a file picked before then is checked and kept.
  The drop zone is no longer in the server's HTML, so it carries no `style` attribute.
- **Slider** and **RangeSlider** take `name`. A RangeSlider posts both values under it, the lower
  first.
- **ContactForm** takes `encType` for a URL action, so `multipart/form-data` can carry a FileUpload
  among its `children`.
