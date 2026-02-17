# MOT History - Visual Testing Guide

## 🎨 What You Should See When Testing

This guide shows exactly what the MOT History feature should look like when working correctly.

---

## 1️⃣ INITIAL PAGE LOAD (`/vehicle-check`)

### Header Section
```
┌─────────────────────────────────────────────────────────────┐
│  [←] Back to Home                                           │
│                                                              │
│  [🛡️] Free Vehicle Check                                    │
│       Official MOT history from GOV.UK                      │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Shield icon visible (blue gradient)
- "Free Vehicle Check" in large text (1.75rem)
- Subtitle in gray text
- Back button with arrow links to home

---

### Search Form
```
┌─────────────────────────────────────────────────────────────┐
│  Enter Vehicle Registration                                 │
│                                                              │
│  ┌────────────────────────────┬──────────────────────────┐  │
│  │                            │                          │  │
│  │        AB12 CDE            │  [🔍] Check Vehicle      │  │
│  │                            │                          │  │
│  └────────────────────────────┴──────────────────────────┘  │
│                                                              │
│  ✓ Full MOT history  ✓ Mileage records                     │
│  ✓ Past failures & advisories  ✓ Expiry dates             │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Input has yellow background (#fffef0)
- Input text is centered, bold, uppercase
- Button is blue (primary color)
- Feature list shows 4 items with checkmarks
- All icons visible

---

## 2️⃣ LOADING STATE

### While Searching
```
┌─────────────────────────────────────────────────────────────┐
│  ┌────────────────────────────┬──────────────────────────┐  │
│  │        BD51SMR             │                          │  │
│  │                            │  Searching...            │  │
│  └────────────────────────────┴──────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Button shows "Searching..." instead of "Check Vehicle"
- Button is disabled (gray, not clickable)
- No error messages visible
- Previous results cleared

---

## 3️⃣ ERROR STATES

### Invalid Registration
```
┌─────────────────────────────────────────────────────────────┐
│  [❌] Invalid UK registration format                         │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Red background (#fef2f2)
- Red border (#fecaca)
- Red text (#dc2626)
- X icon visible

### Vehicle Not Found
```
┌─────────────────────────────────────────────────────────────┐
│  [❌] Vehicle not found. Please check the registration       │
│      number.                                                 │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Same red styling as invalid format
- Clear, friendly message
- Suggests checking the registration

### API Error
```
┌─────────────────────────────────────────────────────────────┐
│  [❌] Failed to fetch MOT history. Please try again.         │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Generic error doesn't expose technical details
- Suggests user action ("try again")

---

## 4️⃣ SUCCESS: VEHICLE SUMMARY

### Vehicle Summary Card
```
┌─────────────────────────────────────────────────────────────┐
│  ┌──────────────┐                                           │
│  │              │  BMW 3 SERIES                             │
│  │   BD51 SMR   │  🚗 Silver  •  Petrol                     │
│  │              │  First registered: 1 Sep 2001             │
│  └──────────────┘                                           │
│                    ┌─────────────────────────────────────┐  │
│                    │  MOT STATUS                         │  │
│                    │  Expires 30 Sep 2024                │  │
│                    └─────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Registration plate:
  - Yellow background (#fffef0)
  - Black border (3px solid)
  - Monospace font
  - Large text (1.5rem)
- Make/Model in large text (1.5rem)
- Color icon (car) and fuel type visible
- First registration date formatted: "DD MMM YYYY"
- MOT Status box:
  - Green background if valid (#f0fdf4)
  - Orange/red if expiring soon
  - Border matches status color
  - Centered text

### MOT Status Color Coding

**Valid (30+ days)**
```
┌─────────────────────────┐
│  MOT STATUS             │  <-- Green border (#22c55e)
│  Expires 30 Oct 2024    │
└─────────────────────────┘
```

**Expiring Soon (15-30 days)**
```
┌─────────────────────────┐
│  MOT STATUS             │  <-- Yellow border (#eab308)
│  Expires in 20 days     │
└─────────────────────────┘
```

**Urgent (< 14 days)**
```
┌─────────────────────────┐
│  MOT STATUS             │  <-- Orange border (#f59e0b)
│  Expires in 7 days      │
└─────────────────────────┘
```

**Expired**
```
┌─────────────────────────┐
│  MOT STATUS             │  <-- Red border (#ef4444)
│  Expired 10 days ago    │
└─────────────────────────┘
```

---

## 5️⃣ MOT TEST HISTORY

### Section Header
```
┌─────────────────────────────────────────────────────────────┐
│  [🕐] MOT Test History (5 tests)                            │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Clock icon visible
- Shows total number of tests
- Clear heading

### Collapsed Test (PASSED)
```
┌─────────────────────────────────────────────────────────────┐
│  [✓]  28 Sep 2023  [Latest]                          PASSED │
│       📊 105,432 mi  •  1 item(s)                        [▼] │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Green checkmark in circle
- Date formatted: "DD MMM YYYY"
- "Latest" badge (blue, small)
- Mileage with thousands separator
- Gauge icon (📊)
- "PASSED" in green text (#22c55e)
- Chevron down (▼) to expand
- Green tint background (rgba(34, 197, 94, 0.05))

### Collapsed Test (FAILED)
```
┌─────────────────────────────────────────────────────────────┐
│  [✗]  15 Sep 2022                                     FAILED │
│       📊 98,234 mi  •  3 item(s)                         [▼] │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Red X in circle
- "FAILED" in red text (#ef4444)
- Red tint background (rgba(239, 68, 68, 0.05))
- Same layout as PASSED test

### Expanded Test with Advisories
```
┌─────────────────────────────────────────────────────────────┐
│  [✓]  28 Sep 2023  [Latest]                          PASSED │
│       📊 105,432 mi  •  1 item(s)                        [▲] │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ [ADVISORY] Nearside Front Tyre worn close to legal    │ │
│  │            limit                                       │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  Test number: ABC123456789                                  │
│  Expired: 30 Sep 2024                                       │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Chevron up (▲) when expanded
- Advisory boxes:
  - Yellow background (#fffbeb)
  - Yellow/orange border (#fde68a)
  - Orange text (#d97706)
  - "ADVISORY" badge in orange background
- Test details at bottom in small gray text

### Expanded Test with Failures
```
┌─────────────────────────────────────────────────────────────┐
│  [✗]  15 Sep 2022                                     FAILED │
│       📊 98,234 mi  •  3 item(s)                         [▲] │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ [FAIL] Headlamp aim too low                           │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ [MAJOR] Exhaust has major leak of exhaust gases       │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ [ADVISORY] Offside rear brake disc worn               │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  Test number: DEF987654321                                  │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- FAIL items:
  - Red background (#fef2f2)
  - Red border (#fecaca)
  - Red text (#dc2626)
- MAJOR items: Same red styling as FAIL
- ADVISORY items: Yellow styling (as above)
- DANGEROUS items (if present): Same red styling, but badge says "DANGEROUS"
- MINOR items (if present): Yellow styling, badge says "MINOR"
- PRS (Pass after Retest) items (if present):
  - Green background (#f0fdf4)
  - Green border (#bbf7d0)
  - Green text (#16a34a)

### Test with No Advisories
```
┌─────────────────────────────────────────────────────────────┐
│  [✓]  10 Sep 2021                                     PASSED │
│       📊 91,003 mi  •  0 item(s)                         [▲] │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  [✓] No advisories or failures recorded                     │
│                                                              │
│  Test number: GHI456789012                                  │
│  Expired: 10 Sep 2022                                       │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Green checkmark icon
- Green text: "No advisories or failures recorded"
- Clean, positive message

---

## 6️⃣ BOOKING CALL-TO-ACTION

### CTA Panel
```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│               Need an MOT or Service?                        │
│                                                              │
│       Book online with MyGarage - we'll take care           │
│       of your vehicle                                        │
│                                                              │
│               [     Book Now     ]                           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Gradient background (primary color to #6366f1)
- White text
- Centered content
- Garage name appears (from config)
- "Book Now" button:
  - White background
  - Primary color text
  - Bold font
  - Good padding
- Button links to: `/book?reg=BD51SMR` (with registration pre-filled)

---

## 7️⃣ FOOTER INFO

### Info Footer
```
┌─────────────────────────────────────────────────────────────┐
│  About this service: This free vehicle check uses official  │
│  data from the UK Government's MOT history service. The     │
│  information shown is the same data used by the DVSA and    │
│  trading standards. For the most accurate results, ensure   │
│  you enter the registration exactly as it appears on your   │
│  V5C document.                                              │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Gray background (#f8fafc)
- Small text (0.85rem)
- Gray text color (muted)
- Rounded corners
- Good padding
- Builds trust and authority

---

## 8️⃣ RESPONSIVE BEHAVIOR

### Mobile View (< 768px)
```
┌───────────────────────┐
│ [←] Back to Home      │
│                       │
│ [🛡️] Free Vehicle     │
│     Check             │
│                       │
│ Enter Registration    │
│ ┌───────────────────┐ │
│ │                   │ │
│ │    BD51 SMR       │ │
│ │                   │ │
│ └───────────────────┘ │
│                       │
│ ┌───────────────────┐ │
│ │ [🔍] Check Vehicle│ │
│ └───────────────────┘ │
│                       │
│ ✓ Full MOT history    │
│ ✓ Mileage records     │
│ ✓ Failures            │
│ ✓ Expiry dates        │
└───────────────────────┘
```

**What to check:**
- Single column layout
- Input and button stack vertically
- Full-width elements
- Touch-friendly sizes (44px min)
- No horizontal scroll
- Features list wraps to 2 columns or stacks

### Registration Plate on Mobile
```
┌─────────────┐
│             │
│  BD51 SMR   │
│             │
└─────────────┘
```

**What to check:**
- Fits within viewport
- Still readable (minimum 1.2rem)
- Maintains UK plate styling

### MOT Tests on Mobile
```
┌─────────────────────┐
│ [✓] 28 Sep 2023     │
│     [Latest]        │
│     PASSED          │
│                     │
│ 📊 105,432 mi       │
│ 1 item(s)      [▼]  │
└─────────────────────┘
```

**What to check:**
- Text wraps appropriately
- All information visible
- Icons don't overlap
- Tap targets adequate size

---

## 9️⃣ INTERACTION STATES

### Input Focus
```
┌────────────────────────────┐
│                            │  <-- Blue outline (focus ring)
│        AB12 CDE            │
│                            │
└────────────────────────────┘
```

**What to check:**
- Visible focus ring (blue, 2-3px)
- Ring appears on keyboard focus
- Ring disappears on blur

### Button Hover
```
┌──────────────────────────┐
│   [🔍] Check Vehicle     │  <-- Slightly darker background
└──────────────────────────┘
```

**What to check:**
- Background darkens slightly
- Cursor changes to pointer
- Smooth transition (0.2s)

### Button Disabled
```
┌──────────────────────────┐
│   Searching...           │  <-- Gray background, no hover
└──────────────────────────┘
```

**What to check:**
- Gray background
- No hover effect
- Cursor remains default (not pointer)
- No click action

### Expand/Collapse Transition
```
[▼] → [▲]  <-- Smooth rotation
```

**What to check:**
- Chevron rotates smoothly
- Content slides in/out (not instant)
- Height transition animated
- No layout jump

---

## 🔟 EDGE CASES

### Very Old Vehicle (20+ tests)
```
┌─────────────────────────────────────────────────────────────┐
│  [🕐] MOT Test History (23 tests)                           │
│                                                              │
│  [Shows all 23 tests in scrollable list]                    │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- All tests visible (no pagination needed)
- Scrollable if necessary
- Performance remains good
- No UI breaking

### Test with Many Advisories (10+)
```
┌─────────────────────────────────────────────────────────────┐
│  [✓]  15 Mar 2020                                    PASSED │
│       📊 85,432 mi  •  12 item(s)                        [▲] │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  [Shows all 12 advisories stacked]                          │
│                                                              │
│  Test number: XYZ789012345                                  │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- All advisories display
- No truncation
- Scrollable if needed
- Layout doesn't break

### Missing Mileage
```
┌─────────────────────────────────────────────────────────────┐
│  [✓]  10 Sep 2021                                    PASSED │
│       Mileage: N/A  •  0 item(s)                         [▲] │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- "N/A" shows gracefully
- Layout remains intact
- No error thrown

### Very High Mileage
```
┌─────────────────────────────────────────────────────────────┐
│  [✓]  10 Sep 2021                                    PASSED │
│       📊 285,432 mi  •  0 item(s)                        [▲] │
└─────────────────────────────────────────────────────────────┘
```

**What to check:**
- Thousands separator works (285,432)
- Number doesn't overflow container
- Remains readable

---

## ✅ VISUAL TESTING CHECKLIST

Use this checklist when manually testing:

**Page Structure**
- [ ] Header with icon and title visible
- [ ] Back button works
- [ ] Search form clearly visible
- [ ] Feature list displays correctly
- [ ] All icons render (no broken images)

**Colors & Branding**
- [ ] Primary color used consistently (blue)
- [ ] Secondary colors appropriate (green/red/yellow)
- [ ] Glass-morphism effect visible (if used)
- [ ] Backgrounds have subtle variations
- [ ] Text contrast meets accessibility standards

**Typography**
- [ ] Headings clear and hierarchical (h1 > h2 > h3)
- [ ] Body text readable (16px minimum)
- [ ] Registration plate font monospace
- [ ] Consistent font family throughout
- [ ] Line height comfortable (1.5-1.6)

**Spacing & Layout**
- [ ] Consistent padding/margins
- [ ] No elements touching edges
- [ ] Comfortable white space
- [ ] Aligned elements (left, center as appropriate)
- [ ] Cards have subtle shadows/borders

**Interactive Elements**
- [ ] All buttons have hover states
- [ ] Focus states visible for keyboard users
- [ ] Disabled states clearly distinguished
- [ ] Click/tap targets adequate size
- [ ] Smooth transitions/animations

**Responsive Design**
- [ ] Looks good on iPhone (375px)
- [ ] Looks good on iPad (768px)
- [ ] Looks good on desktop (1920px)
- [ ] No horizontal scrolling on mobile
- [ ] Text remains readable at all sizes

**Error States**
- [ ] Errors display prominently
- [ ] Error messages helpful and friendly
- [ ] Error styling consistent
- [ ] Errors don't break layout

**Data Display**
- [ ] All vehicle details show correctly
- [ ] Dates formatted consistently
- [ ] Numbers formatted with separators
- [ ] Lists display cleanly
- [ ] No data truncation (unless intended)

---

## 🎬 CONCLUSION

The MOT History feature provides a **professional, polished interface** for checking vehicle MOT history. When working correctly, it should feel:

✅ **Fast** - Results in < 3 seconds  
✅ **Clean** - Uncluttered, easy to scan  
✅ **Trustworthy** - Official government data  
✅ **Actionable** - Clear next steps (Book Now)  
✅ **Responsive** - Works on all devices  
✅ **Accessible** - Usable by everyone  

**Status**: Ready for production use! 🚀

