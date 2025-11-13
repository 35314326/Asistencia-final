# Design Guidelines: Instituto Superior Attendance System

## Design Approach
**Hybrid Approach**: Combining Material Design principles for data-intensive sections with custom swipe-first mobile interactions. Drawing inspiration from modern productivity tools (Linear, Notion) for admin panels and gesture-based apps (Tinder, Instagram Stories) for the attendance interface.

## Core Design Principles
1. **Mobile-First Gestures**: Primary interactions through natural swipe mechanics
2. **Speed & Clarity**: Minimal cognitive load for rapid attendance taking
3. **Role-Aware Interfaces**: Different layouts optimized for each user role
4. **Data Density Balance**: Information-rich admin panels vs. focused swipe interface

---

## Typography System

**Font Stack**: 
- Primary: 'Inter' or 'Plus Jakarta Sans' (Google Fonts)
- Fallback: system-ui, sans-serif

**Scale**:
- Headings: text-3xl (admin headers), text-2xl (section titles), text-xl (card headers)
- Body: text-base (primary content), text-sm (metadata, labels)
- Small: text-xs (timestamps, helper text)

**Weights**: 
- Regular (400) for body text
- Medium (500) for labels and buttons
- Semibold (600) for headings
- Bold (700) for emphasis and key metrics

---

## Layout System

**Spacing Primitives**: Consistently use units of **2, 3, 4, 6, 8, 12, 16**
- Micro spacing: p-2, gap-3 (between related elements)
- Standard spacing: p-4, gap-4, mb-6 (card padding, form fields)
- Section spacing: py-8, py-12 (section separators)
- Large spacing: py-16, mb-16 (page-level separation)

**Containers**:
- Mobile: Full width with px-4 
- Admin panels: max-w-7xl mx-auto px-6
- Swipe interface: max-w-sm mx-auto (centered card stack)
- Forms: max-w-2xl

**Grid Systems**:
- Admin tables: Full-width responsive tables with horizontal scroll on mobile
- Dashboard cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Student list: Single column (mobile-optimized for swipe)

---

## Component Library

### Navigation
**Top Bar** (All Screens):
- Height: h-16
- Logo/title left, user menu right
- Role badge visible
- Sync status indicator (offline mode)

**Side Navigation** (Desktop Admin):
- Width: w-64
- Collapsible to w-16 (icon-only)
- Grouped by role permissions
- Active state with border-l-4

### Swipe Interface (Primary Attendance Screen)

**Filter Section**:
- Compact dropdown selectors
- Fecha (calendar picker), Profesorado, Año, División, Materia
- Arranged in 2x3 grid on mobile (grid-cols-2 gap-3)
- Each selector: p-3 rounded-lg with border

**Student Card**:
- Dimensions: w-full max-w-sm aspect-[3/4]
- Large photo (60% of card height)
- Name overlay at bottom with gradient backdrop
- Rounded-2xl with shadow-2xl
- Swipe indicators: subtle arrows or icons on left/right edges

**Swipe Animations**:
- Rotation: rotate-3 to rotate-6 based on drag distance
- Opacity: Fade out as card exits (opacity-0)
- Shadow tint: Dynamic shadow color (red/green) based on direction
- Next card: Scale from scale-95 to scale-100 with slight translation

**Action Buttons** (Below Card):
- Undo button: Large circular button with icon, p-4 rounded-full
- Skip/Manual mark: Secondary actions, smaller size

**Progress Bar**: 
- Linear indicator showing "X of Y students"
- Fixed to bottom or just above card
- h-1 with animated progress fill

### Admin Panels

**Dashboard Cards**:
- Stats cards: p-6 rounded-xl with shadow-md
- Large number (text-4xl font-bold) above label (text-sm)
- Icon in top-right corner
- Hover: shadow-lg transition

**Data Tables**:
- Striped rows (alternate background)
- Header: sticky top-0 with backdrop-blur
- Row height: py-4
- Actions column: Right-aligned icon buttons
- Mobile: Collapse to cards with key info

**Forms**:
- Label above input pattern
- Input height: h-12 (comfortable touch target)
- Spacing between fields: space-y-4
- Section grouping with border-t and pt-6
- Required fields marked clearly
- Photo upload: Large dropzone area (aspect-square) with preview

### Modals & Overlays

**Modal Structure**:
- Centered with max-w-2xl
- Backdrop: backdrop-blur-sm with dark overlay
- Content padding: p-6
- Header with title and close button
- Footer with action buttons right-aligned

**Confirmation Dialogs**:
- Smaller max-w-md
- Icon + message + actions pattern
- Destructive actions use visual weight (not color)

### Status Indicators

**Attendance States**:
- Cards showing presente/ausente with clear visual differentiation through iconography
- Badge components with rounded-full px-3 py-1

**Sync Status**:
- Persistent indicator when offline
- Animated pulse when syncing
- Fixed position (top-right or bottom)

---

## Animation Guidelines

**Keep Minimal & Purposeful**:
- Swipe cards: Transform, rotate, scale (300ms ease-out)
- Page transitions: Fade + subtle slide (200ms)
- Hover states: Shadow lift (150ms)
- Loading states: Skeleton screens or subtle spinner
- Avoid excessive animations in data tables and forms

**Gesture Feedback**:
- Immediate visual response to touch/drag (<16ms)
- Haptic feedback cues where supported
- Cancel animation if user reverses gesture

---

## Responsive Breakpoints

- **Mobile (base)**: Single column, full-screen swipe interface
- **Tablet (md:768px)**: Side-by-side panels where appropriate
- **Desktop (lg:1024px)**: Full admin layout with sidebar + main content
- **Large (xl:1280px)**: Wider containers, more table columns visible

---

## Key Interaction Patterns

**Swipe Mechanics**:
- Threshold: 40% of card width to trigger action
- Elastic snap-back if threshold not met
- Clear visual feedback with dynamic shadows/rotation
- Sound/haptic on successful swipe (optional)

**Bulk Actions**:
- "Marcar todos presente/ausente" quick action button
- Confirmation before bulk operations
- Undo capability for recent bulk changes

**Offline Behavior**:
- Clear badge showing "Sin conexión"
- Queue indicator showing pending syncs
- Auto-retry on connection restore
- Visual confirmation when sync completes

---

## Accessibility

- Touch targets: Minimum 44x44px (h-12 w-12 or larger)
- Form labels: Explicit association with inputs
- Keyboard navigation: Full support in admin panels
- Focus states: Visible ring with appropriate offset
- Screen reader: Descriptive ARIA labels on swipe actions
- High contrast: Sufficient differentiation without relying solely on visual treatment

---

## Images

**Student Photos**:
- Format: webp, optimized for mobile
- Dimensions: 400x600px (portrait aspect-[2/3])
- Fallback: Avatar with initials if no photo
- Upload interface: Camera capture primary, file upload secondary

**Empty States**:
- Illustrations for empty student lists, no data scenarios
- Simple, friendly line art style
- Centered with explanatory text and call-to-action

**No large hero images** - This is a utility application focused on rapid data entry and management.