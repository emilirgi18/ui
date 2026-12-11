# @emilirgi/ui

Accessible React components on [React Aria](https://react-spectrum.adobe.com/react-aria/), styled with
Tailwind CSS v4 tokens. Forms, dialogs and menus, navigation, feedback, data display, and page sections
for marketing and portfolio sites. Any brand, light and dark.

> Work in progress: v0.x. The component list grows milestone by milestone (see `.10x/status.md`).

## Install

```bash
npm install @emilirgi/ui
```

```css
/* your main stylesheet */
@import 'tailwindcss';
@import '@emilirgi/ui/styles.css';
@source '../node_modules/@emilirgi/ui/dist'; /* Tailwind does not scan node_modules by itself */
```

Needs React 19 and Tailwind CSS 4.1+. Full docs: Storybook (`npm run storybook`).

## Develop

```bash
npm install
npm run storybook     # docs and every component state on http://localhost:6006
npm run check         # typecheck, lint, format, tests, contrast, build, package lint, size
npm run check:full    # plus the Storybook build and the real-browser accessibility sweep
```

## Licence

MIT
