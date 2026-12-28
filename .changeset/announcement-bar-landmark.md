---
'@emilirgi/ui': patch
---

AnnouncementBar is an `<aside>` named "Announcement" (the new `label` prop), so its line is no
longer outside every landmark. A line too long for the screen now cuts only its text: the link
keeps its whole label after it, 44px to a finger, where before it was cut away with the text on a
phone. The doc gives the length that fits: about 45 characters, the link's label included, at
390px. Found by the docs site.
