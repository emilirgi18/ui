---
'@emilirgi/ui': minor
---

Every control outside running text is now 44px to a finger on a touch screen. A new `touch-target`
utility gives a small control an invisible 44px touch area centred on it, so nothing around it moves.
It is used on breadcrumb links, standalone arrow links, a toast's action, a tag's Remove, NavMenu's
links, SegmentedControl's segments, ContactDetails' links and the empty cart's link. SideNav's
chevron is 44px on touch. NumberField and the shop's quantity field are 46px on touch, so the steps
and the number are 44px inside the border. The Slider thumb's touch circle is now the full 44px; it
was 40px.
