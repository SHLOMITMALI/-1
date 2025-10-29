# Design Guidelines - AI Course Survey Application

## Design Approach
**System Selected**: Custom design inspired by Glassmorphism with Material Design motion principles
**Rationale**: Interactive survey requiring engagement through visual delight, smooth animations, and clear progress indicators. The Hebrew RTL interface demands careful consideration of layout and typography.

## Core Design Principles

### 1. Visual Language - Glassmorphism + Gradient Mastery
- **Frosted Glass Cards**: All question cards use `backdrop-blur-xl` with `bg-white/5` to `bg-white/10` overlays
- **Border Treatment**: Consistent `border border-white/20` with subtle glow effects
- **Multi-layer Depth**: Background gradients → Particles → Frosted cards → Content
- **Shadow System**: Use `shadow-2xl` for cards, custom `shadow-{color}-500/50` for accent glows

### 2. Color System & Themes

**Three Complete Theme Palettes**:

Purple Theme (Default):
- Gradient: `from-purple-600 via-pink-600 to-blue-600`
- Accent: `from-purple-500 to-pink-500`
- Glow: `shadow-purple-500/50`

Blue Theme:
- Gradient: `from-blue-600 via-cyan-600 to-teal-600`
- Accent: `from-blue-500 to-cyan-500`
- Glow: `shadow-blue-500/50`

Green Theme:
- Gradient: `from-green-600 via-emerald-600 to-teal-600`
- Accent: `from-green-500 to-emerald-500`
- Glow: `shadow-green-500/50`

**Color Application**:
- Background: Full-screen gradients on `min-h-screen` containers
- Interactive elements: Gradient accents on selected/active states
- Neutral overlays: White with opacity (10%-20%) for unselected states
- Text: Pure white (`text-white`) with opacity variations (70%-90% for secondary)

### 3. Typography - RTL Hebrew Excellence

**Hierarchy**:
- H1 (Success/Welcome): `text-6xl font-black` 
- H2 (Question titles): `text-3xl md:text-4xl font-black`
- Body/Options: `text-lg font-medium`
- Helper text: `text-sm font-medium`
- Labels: `text-sm font-medium text-white/80`

**RTL Considerations**:
- All containers: `dir="rtl"`
- Icon positioning: Right-side for checkmarks, left-side for navigation arrows (reversed)
- Text alignment: Natural right-alignment for Hebrew

### 4. Layout System - Card-Centric Design

**Spacing Primitives** (Tailwind units):
- Internal card padding: `p-8 md:p-12`
- Element gaps: `gap-3`, `gap-4`
- Section spacing: `mb-6`, `mb-8`, `mt-8`
- Margins: `m-4` for containers

**Container Strategy**:
- Full viewport background gradients
- Centered max-width cards: `max-w-2xl` for questions, `max-w-3xl` for success
- Responsive padding: `p-4` mobile, `p-8` desktop

**Border Radius**:
- Cards: `rounded-3xl`
- Buttons/Inputs: `rounded-xl`
- Pills/Badges: `rounded-full`

### 5. Component Library

**Question Card**:
- Frosted glass container with 3D flip animation on entry/exit
- Emoji header (text-6xl) with rotation animation
- Options as interactive cards with hover states
- Navigation buttons at bottom (full-width on mobile, flex-1 on desktop)

**Option Cards** (Radio/Checkbox):
- Unselected: `bg-white/10 border-2 border-white/20`
- Selected: Gradient background with accent colors, white border, glow shadow
- Hover: `hover:bg-white/20 hover:border-white/40` with `scale: 1.02` transform
- Contains: Large emoji (text-4xl), label text, checkmark icon on selection

**Progress Bar Component**:
- Container: Glassmorphic card with stats (current step, percentage, time remaining)
- Bar: `h-4 bg-white/10` track with gradient-filled progress
- Step indicators: Circular badges showing completed (with checkmark), current (pulsing), upcoming
- Motivational messages change based on progress percentage

**Input Fields** (Contact form):
- Background: `bg-white/10 backdrop-blur-sm`
- Border: `border-2 border-white/20`, `focus:border-white/60`
- Text: `text-white text-lg`
- Placeholder: `text-white/40`
- Error state: `border-red-400` with error message below

**Buttons**:
- Primary (Next/Submit): Gradient background with accent colors, `font-black`, glow shadow
- Secondary (Back): `bg-white/10 border-2 border-white/30`
- Disabled: `opacity-50 cursor-not-allowed`
- All buttons: `rounded-xl py-4 px-6` with icons

### 6. Animation Strategy

**Entry Animations** (Framer Motion):
- Cards: 3D rotation flip with horizontal slide (`rotateY: 45deg`, `x: 1000px`)
- Spring physics: `stiffness: 300, damping: 30`
- Stagger children by 0.05s for list items

**Micro-interactions**:
- Hover: `scale: 1.02` with slight x-translation
- Tap: `scale: 0.98`
- Selected options: Scale pulse `[1, 1.2, 1]`
- Emojis: Rotation wiggle `[0, 20, -20, 0]` on infinite loop

**Background Effects**:
- Particle system: 30-50 white circles with blur, floating in random patterns
- Floating emojis: ✨💫⭐ with scale/rotate/opacity animations
- Gradient shimmer: Animated gradient overlay on progress bar

**Success Screen**:
- 100 confetti pieces (circles, squares, triangles) in 8 colors
- Falling physics with rotation
- Trophy icon: Scale + rotate entry with spring bounce
- 6 floating celebration emojis (🎉🎊✨🌟💫⭐)

### 7. Responsive Breakpoints

**Mobile First Approach**:
- Base: Single column, reduced padding (`p-4`), smaller text
- md (768px): Two-column navigation buttons, increased padding (`p-8`)
- lg (1024px): Larger text sizes, more generous spacing

**Touch Optimization**:
- Large touch targets: Minimum `p-4` on interactive elements
- Increased emoji sizes for visual appeal
- No hover-dependent functionality

### 8. Accessibility & UX

**Validation Feedback**:
- Real-time validation with error messages below fields
- Red border treatment (`border-red-400`)
- AlertCircle icon with error text
- Character counter for textarea fields

**Progress Communication**:
- Visual progress bar with percentage
- Step indicators (numbered circles)
- Time estimation (remaining + completed)
- Motivational messages at milestones

**Keyboard Navigation**:
- Enter: Advance (disabled in textarea)
- Backspace: Go back (disabled in input fields)
- Arrow keys: Navigate forward/back
- Focus indicators: `outline-2 outline-white/50`

### 9. Special Features

**Auto-save Notification**:
- Floating toast: `bg-white/10 backdrop-blur-sm`
- Position: Bottom-right
- Animation: Slide in, hold 2s, slide out
- Icon + text: "נשמר אוטומטית ✓"

**Theme Switcher**:
- Three circular buttons in top-left corner
- Each shows theme's gradient preview
- Active theme has white border

**Loading States**:
- Spinner icon rotation
- Disabled button state
- "שולח..." text replacement

## Images
This application does not require images. All visual interest comes from:
- Gradient backgrounds
- Large decorative emojis (serving as illustrations)
- Particle effects and confetti animations
- Glassmorphic card treatments

The design creates visual richness through color, motion, and typography rather than photographic imagery.