# Product Manager: wave-8

**Date:** 2026-12-20 · **Spec:** `.10x/specs/2026-12-20-wave-8-design.md` (approved 2026-12-20)

## Users
1. **A developer building an app's working screens:** wants parts that look like the rest, post
   their values with a form, take plain values (`string[]`, `File[]`, hex), and plug into React Hook
   Form without glue code.
2. **The people using those screens:** keyboard, screen-reader, touch and low-vision users who need
   to attach files without dragging, reorder without dragging, read a long table by keyboard, resize
   a panel or a column without a mouse, and never lose a step's answers in a wizard.

## User stories
- As a developer, I put `FileUpload` with `accept={['application/pdf']}` and `maxSize={5_000_000}`
  in a form and receive the files in my server function.
- As a developer, I upload images as soon as they're picked and show each one's progress, with
  thumbnails.
- As a developer, I collect tags with suggestions and read them with `formData.getAll('tags')`.
- As a developer, I let a shop owner pick a brand colour from six presets or type a hex.
- As a developer, I build a four-step setup with a wizard, marking each step done when it's valid,
  and post every step's fields in one form.
- As a developer, I show 2,000 orders in a DataTable that sorts and searches them, and load more as
  the user scrolls; for server data I pass the sort, the search and the page myself.
- As a developer, I let users reorder a list and a folder tree, and get one `onReorder` event to
  apply with a helper.
- As a developer, I put a details panel beside my list from 1280px, resizable, that becomes a sheet
  on smaller screens.
- As a developer, I wire my form to React Hook Form with `FormTextField` and friends, and the first
  invalid field takes focus.
- As a user, I attach a file with the Choose files button, and I'm told plainly why one was refused.
- As a keyboard user, I move a row up with Enter and the arrows; as a pointer user without a steady
  hand, I press the handle and choose Move up.
- As a user on a phone, I close a bottom sheet by swiping it down or with its Close button.

## Scope
In: the 13 parts, the reorder helpers and the adapter of the spec's §3, with image previews and
loading more rows. Out: the spec's §6 (sending files, image editing, a colour wheel, editable cells,
column hiding, dragging between lists, React Hook Form 8, other form libraries).

## Success criteria
| Criterion | Measure |
|---|---|
| Accessible | 0 axe violations light and dark for every new story; keyboard tests per part; every drag has a keyboard way and a pointer way without dragging; all four browser guards clean |
| Compatible | Every existing test unchanged; every existing story's geometry unchanged against `4f4b643`; Table, Toolbar, AppShell and Drawer unchanged without the new props |
| Fast with long lists | 1,000 rows with `height` keep under 60 rows in the page |
| Light | The all-app line at most about 210 kB (owner); each heavy part within its own line |
| Released | A minor, merged and published only on the owner's word |
