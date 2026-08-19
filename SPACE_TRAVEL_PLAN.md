# Space Travel Website Implementation Plan (Hybrid Z-Axis + Horizontal Navigation)

**Project**: Interactive Space Travel Landing Page with Depth-Based Section Navigation
**Timeline**: 3-4 weeks  
**Assets**: earth.svg, space.svg, existing MultiverseFlight components  
**Framework**: Next.js 15+ with GSAP, Three.js, TypeScript

---

## 1. Project Overview

Build an immersive, multi-modal space travel website that:
- **Hero**: Earth SVG + starfield (SpaceParticles) with mission statement
- **Main Navigation**: Z-axis depth progression (mouse wheel = forward/backward in space)
- **Sections**: Each section appears as an elegant 3D card at different Z depths
- **Theme Transitions**: 3 gradient phases (Light white → Transition → Deep dark) as user navigates deeper
- **Detail Exploration**: Horizontal scroll within each card to reveal comprehensive content
- **Return Navigation**: "Go Back" button to exit detail view and resume Z-axis progression

### Key Differentiators
- **Hybrid Navigation**: Z-axis (page-like section flow) + X-axis (detail carousel within sections)
- **No Vertical Scroll**: Page locked to viewport; all navigation via depth & horizontal
- **Three Theme Phases**: Distinct visual/gradient evolution based on Z-depth position
- **Elegant Card Reveal**: GSAP reveals minimal info initially; horizontal scroll exposes details
- **Next.js Page Analogy**: Each Z-position section behaves like a Next.js page route

---

## 2. Architecture & Component Structure

### High-Level Navigation Flow
```
MAIN Z-AXIS NAVIGATION (Mouse Wheel / Trackpad)
───────────────────────────────────────────────

  Mouse Wheel Forward ──→ Camera moves deeper (Z increases)
  Mouse Wheel Back    ──→ Camera moves closer (Z decreases)

  Z: 0px          Z: 1500px       Z: 3500px       Z: 5500px       Z: 7500px
  ┌──────┐        ┌──────┐        ┌──────┐        ┌──────┐        ┌──────┐
  │ Hero │   →    │ Card │   →    │ Card │   →    │ Card │   →    │ Card │
  │ Earth│        │ Home │        │About │        │Service         │Press │
  │      │        │      │        │      │        │      │        │      │
  └──────┘        └──────┘        └──────┘        └──────┘        └──────┘
  Light Theme    Light Theme    Transition Theme  Dark Theme      Dark Theme
  Blue particles  Blue particles Sky-blue particles Sky-blue       Deep void
                  
                  ↓ User wants more info ↓
                  
                  HORIZONTAL DETAIL SCROLL (X-Axis)
                  ──────────────────────────────────
                  [← Go Back]  Card Content  [→ More]
                  ↓ Horizontal Swipe / Scroll ↓
                  Full description + images + features
                  ↓
                  [← Go Back Button]  Return to Z-axis navigation
```

### Component Hierarchy (Depth-Based Navigation)
```
SpaceTravel (Page Entry Point)
├── SpaceHero (Z = 0px)
│   ├── EarthSvg
│   ├── SpaceParticles (Three.js field)
│   └── HeroTextOverlay
│
├── ZAxisNavigator (Master Controller)
│   ├── Handles mouse wheel / trackpad input
│   ├── Manages camera Z position interpolation
│   ├── Triggers section visibility at Z thresholds
│   └── Manages theme/gradient transitions
│
├── SectionCard (×5 Content Sections)
│   ├── Rendered at fixed Z depths (1500, 3000, 4500, 6000, 7500px)
│   ├── Initially: Minimal info + scroll hint
│   ├── DetailScroller (Horizontal carousel)
│   │   ├── Summary view (initial)
│   │   ├── Details view (main content)
│   │   └── Features view (optional)
│   └── GoBackButton (Exit detail mode)
│
├── ThemeController
│   ├── Monitors Z position
│   ├── Interpolates gradients between 3 phases
│   ├── Manages glow layers & particle colors
│   └── Updates background atmosphere
│
└── SpaceParticles (Background layer)
    ├── Blue (0-2000px Z)
    ├── Sky-Blue transition (2000-4500px Z)
    └── Deep void (4500-7500px Z)
```

---

## 3. Hero Section (Z = 0px)

### Initial State (Camera Position: Z = 0)
**Visual Layer Stack** (back to front):
1. **Space Background**: space.svg stretched to viewport fill
2. **Particle Field**: Three.js SpaceParticles (blue, 0.7 opacity, subtle rotation)
3. **Earth SVG**: Centered or bottom-right, large scale (500-600px), full opacity
4. **Text Overlay**: Mission statement + "Scroll wheel to explore" hint
5. **Status Indicator**: Current Z-depth label (e.g., "Z: 0 / Hero")

### Interaction
- User scrolls mouse wheel forward → Hero fades out, first SectionCard fades in (camera transitions to Z = 1500px)
- Mouse wheel back → Always returns to hero
- No vertical page scroll; entire experience locked to viewport

### Animation Details
- **Earth SVG**: Subtle 3D rotation on mouse move (rotateX, rotateY), slight bob animation
- **Particles**: Gentle rotation responsive to mouse movement (horizontal/vertical tilt)
- **Text fade**: Triggered when camera passes Z = 500px threshold (opacity → 0)
- **GSAP Tween**: Use `gsap.to()` for smooth 0.6s transitions between Z positions

### Component Template
```tsx
// components/SpaceHero.tsx
export default function SpaceHero() {
  return (
    <section className="relative h-screen w-full overflow-hidden">
      <Image src="/images/space.svg" layout="fill" objectFit="cover" priority />
      <SpaceParticles phaseColor="blue" opacity={0.7} />
      
      <div className="absolute inset-0 flex items-center justify-center">
        <Image
          src="/images/earth.svg"
          width={600}
          height={600}
          priority
          className="will-change-transform"
        />
      </div>
      
      <HeroTextOverlay />
      <ZDepthIndicator currentZ={0} />
    </section>
  );
}
```

---

## 4. Z-Axis Navigation System

### Input Handling & Camera Movement
**Primary Input**: Mouse wheel / Trackpad scroll
```ts
// Pseudocode: Capture wheel events and update Z position
window.addEventListener('wheel', (e) => {
  e.preventDefault(); // Block vertical scroll
  const zDelta = e.deltaY * 0.5; // Sensitivity tuning
  currentZ = Math.max(0, Math.min(currentZ + zDelta, 7500));
  
  // Trigger GSAP tween to smoothly animate camera to new Z
  gsap.to(camera, { z: currentZ, duration: 0.6, ease: "sine.inOut" });
});
```

### Section Positioning & Reveal Windows

| Z Position | Section | Theme Phase | Particle Color | Card Tone | Gradient |
|-----------|---------|-------------|------------------|-----------|----------|
| 0 px | Hero | Intro | Blue (#3b82f6) | N/A | White → Light Blue |
| 1500 px | Home | Phase 1 (Light) | Blue (#3b82f6) | Light | Light gradient |
| 3000 px | About | Phase 1 (Light) | Blue → Sky-Blue | Light | Light-to-mid gradient |
| 4500 px | Services | Phase 2 (Transition) | Sky-Blue (#9ad6ff) | Dark | Mid gradient |
| 6000 px | Innovation | Phase 3 (Dark) | Sky-Blue → Deep | Dark | Dark gradient |
| 7500 px | Press/Contact | Phase 3 (Dark) | Deep void | Dark | Deep-dark gradient |

### Reveal & Focus Logic

**Reveal Window** (Card entrance/exit):
```ts
// Card becomes visible/invisible based on camera Z proximity
// Triggered when camera Z enters ±1000px threshold from card Z

function shouldRevealCard(cameraZ: number, cardZ: number, threshold: number = 1000) {
  return Math.abs(cameraZ - cardZ) <= threshold;
}

// GSAP animation on reveal:
gsap.to(card, {
  opacity: 1,
  blur: 0,
  scale: 1,
  duration: 0.8,
  ease: "power2.inOut"
});
```

**Peak Focus Window** (Card at center of viewport):
```ts
// Card is sharpest/largest when camera Z matches card Z ±300px
// Opacity & blur respond to proximity

const proximityRatio = Math.abs(cameraZ - cardZ) / 1000; // 0 = peak, 1 = edge
const opacity = 1 - proximityRatio * 0.6;
const blur = proximityRatio * 4;
const scale = 1 - proximityRatio * 0.1;
```

### Theme Gradient Transitions (3 Phases)

**Phase 1 (Light) - Z: 0 to 3000px**
- Gradient: `linear-gradient(180deg, #ffffff 0%, #eef5ff 100%)`
- Particle color: Pure blue (#3b82f6)
- Glow: Soft white radial (top)
- Card background: White/light transparent
- Text: Dark blue (#124677)

**Phase 2 (Transition) - Z: 3000 to 4500px**
- Gradient: `linear-gradient(180deg, #d8ebff 0%, #091225 100%)`
- Particle color: Lerp blue → sky-blue
- Glow: Fade light, emerge deep-blue
- Card background: Slate-950 semi-transparent
- Text: Sky-blue light

**Phase 3 (Dark) - Z: 4500 to 7500px**
- Gradient: `linear-gradient(180deg, #040b1f 0%, #020617 100%)`
- Particle color: Deep sky-blue (#0f172a shades)
- Glow: Deep radial (center)
- Card background: Black/void semi-transparent
- Text: Sky-50 / white

```ts
// GSAP interpolation for smooth transitions
function getThemeAtZ(z: number) {
  if (z < 3000) {
    return interpolatePhase1(z / 3000);
  } else if (z < 4500) {
    return interpolatePhase2((z - 3000) / 1500);
  } else {
    return interpolatePhase3((z - 4500) / 3000);
  }
}
```

---

## 5. Content Card Structure (Depth-Positioned Sections)

### Section Card Configuration
Each section appears as a 3D card centered in viewport at its Z-depth. Cards support progressive reveal:

```typescript
type SectionCard = {
  id: string;                    // "home", "about", "services", etc.
  zPosition: number;             // Depth position (1500, 3000, 4500, 6000, 7500px)
  eyebrow: string;               // "01 / Home"
  title: string;                 // Main heading (always visible)
  tagline: string;               // 1-line summary (always visible)
  
  // Detail view content (revealed on horizontal scroll)
  details: {
    description: string;         // Full description
    features: string[];          // Bullet points/features
    cta: string;                 // Call-to-action button text
    ctaLink?: string;            // Optional link URL
    images?: string[];           // Optional carousel images
  };
  
  tone: "light" | "dark";        // Styling variant (auto-set based on Z)
  icon?: React.ReactNode;        // Optional SVG icon
};
```

### Pre-Defined Section Stack (5 Sections)
```typescript
const sections: SectionCard[] = [
  {
    id: "home",
    zPosition: 1500,
    eyebrow: "01 / Mission",
    title: "Speed, Security, Innovation",
    tagline: "Explore our core values →",
    details: {
      description: "We are at the forefront of...",
      features: ["Feature 1", "Feature 2", "Feature 3"],
      cta: "Learn More",
      images: ["/img1.png", "/img2.png"]
    },
    tone: "light",
  },
  {
    id: "about",
    zPosition: 3000,
    eyebrow: "02 / About Us",
    title: "Identity Systems Built for Trust",
    tagline: "Trust at every checkpoint →",
    details: { /* ... */ },
    tone: "light",
  },
  {
    id: "services",
    zPosition: 4500,
    eyebrow: "03 / Services",
    title: "Verification & Compliance",
    tagline: "Operational security made simple →",
    details: { /* ... */ },
    tone: "dark",
  },
  {
    id: "innovation",
    zPosition: 6000,
    eyebrow: "04 / Innovation",
    title: "Research & Development",
    tagline: "Building the future →",
    details: { /* ... */ },
    tone: "dark",
  },
  {
    id: "contact",
    zPosition: 7500,
    eyebrow: "05 / Contact",
    title: "Get in Touch",
    tagline: "Let's explore together →",
    details: { /* ... */ },
    tone: "dark",
  },
];
```

### Card Display Modes

**Mode 1: Summary (Initial Reveal)**
```
┌─────────────────────────────────┐
│  01 / Home                      │
│                                 │
│  Speed, Security, Innovation    │
│                                 │
│  Explore our core values →      │
│  [Scroll horizontally for more] │
└─────────────────────────────────┘
```

**Mode 2: Detail (User scrolls horizontally)**
```
┌─────────────────────────────────┐
│ [← Go Back]                     │
│                                 │
│ Speed, Security, Innovation     │
│                                 │
│ We are at the forefront of      │
│ providing cutting-edge solutions │
│                                 │
│ • Feature 1                     │
│ • Feature 2                     │
│ • Feature 3                     │
│                                 │
│ [Learn More Button]             │
└─────────────────────────────────┘
```

---

## 6. Component Implementation Breakdown

### 6.1 SpaceHero Component
**Purpose**: Hero section at Z = 0; Earth + starfield gateway to navigation
**Key Props**: None (uses static assets)
**Dependencies**: Image, SpaceParticles, ZDepthIndicator
**Key Animations**:
- Earth gentle 3D rotation (mouse-responsive)
- Particle field subtle wobble
- Text fade-out when camera Z > 500px
- GSAP tween to transition camera to next section on wheel input

**State Management**: Listens to global `cameraZ` state
**File**: `src/app/components/SpaceHero.tsx`

---

### 6.2 ZAxisNavigator (NEW - Master Controller)
**Purpose**: Manages camera Z position, input handling, section reveal logic
**Key Props**: 
- `sections: SectionCard[]`
- `onSectionChange?: (id: string) => void`

**Core Responsibilities**:
```ts
// 1. Capture wheel/trackpad input → Update camera Z
// 2. Prevent default vertical scroll (e: preventDefault)
// 3. Trigger GSAP camera tween (0.6s easing)
// 4. Calculate which cards should be visible/focused
// 5. Dispatch custom events for theme updates
// 6. Handle detail mode entry/exit (lock Z navigation)
```

**Key Methods**:
- `updateCameraZ(delta: number)`: Adjust camera position with momentum damping
- `getFocusedSection(z: number)`: Return section within reveal threshold
- `enterDetailMode(sectionId: string)`: Lock Z navigation, enable horizontal scroll
- `exitDetailMode()`: Unlock Z navigation

**State**:
```ts
const [cameraZ, setCameraZ] = useState(0);
const [focusedSection, setFocusedSection] = useState<string | null>(null);
const [detailMode, setDetailMode] = useState(false);
const [theme, setTheme] = useState<'light' | 'transition' | 'dark'>('light');
```

**File**: `src/app/components/ZAxisNavigator.tsx`

---

### 6.3 SectionCard Component (NEW)
**Purpose**: Individual 3D card at fixed Z-depth; displays in two modes (summary/detail)
**Key Props**:
- `section: SectionCard`
- `cameraZ: number` (from ZAxisNavigator)
- `isVisible: boolean`
- `isFocused: boolean`
- `onEnterDetail: (sectionId: string) => void`
- `onExitDetail: () => void`

**Render Logic**:
```ts
// If camera Z is not within ±1000px of card Z → hide (opacity: 0)
// If within threshold → fade in with blur animation
// If camera Z ≈ card Z (±300px) → peak focus (opacity: 1, blur: 0, scale: 1)
// If user clicks card or swipes right → enter detail mode
```

**Internal State**:
- `isDetailOpen: boolean`
- Communicates with parent ZAxisNavigator via props callbacks

**Key Animations**:
- Reveal: GSAP fade-in + blur reduction (0.8s)
- Proximity-based opacity/blur/scale updates
- Detail view horizontal scroll (Framer Motion or CSS scroll-snap)

**File**: `src/app/components/SectionCard.tsx`

---

### 6.4 DetailScroller Component (NEW)
**Purpose**: Horizontal carousel/swiper for card detail content
**Key Props**:
- `details: SectionCardDetails`
- `onGoBack: () => void`

**Structure**:
```tsx
<DetailScroller>
  {/* View 1: Summary + image */}
  <DetailView index={0}>
    <h2>{section.title}</h2>
    <p>{section.details.description}</p>
    <Image src={section.details.images?.[0]} />
  </DetailView>
  
  {/* View 2: Features + list */}
  <DetailView index={1}>
    <h3>Features</h3>
    <ul>{section.details.features.map(f => <li>{f}</li>)}</ul>
  </DetailView>
  
  {/* View 3: CTA */}
  <DetailView index={2}>
    <button>{section.details.cta}</button>
  </DetailView>
  
  {/* Go Back button (sticky) */}
  <GoBackButton onClick={onGoBack} />
</DetailScroller>
```

**Interaction**:
- Horizontal swipe/scroll to navigate between views
- "Go Back" button always visible (top-left)
- Smooth scroll-snap between views
- Animate views in/out on navigation

**File**: `src/app/components/DetailScroller.tsx`

---

### 6.5 ThemeController Component (NEW)
**Purpose**: Monitors camera Z and interpolates gradient/theme transitions
**Key Props**:
- `cameraZ: number`

**Responsibilities**:
- Read current Z position
- Interpolate between 3 gradient phases
- Update background SVG gradient
- Control particle field color/opacity
- Manage glow layer visibility

**Output**: Updates global CSS variables or emits theme state
```ts
// Updates applied to document root or context provider
--theme-gradient-start: #ffffff -> #040b1f
--theme-gradient-end: #eef5ff -> #020617
--particle-color: #3b82f6 -> #0f172a
--glow-opacity: 1 -> 0.5
```

**File**: `src/app/components/ThemeController.tsx`

---

### 6.6 SpaceParticles Component (Minor Updates)
**Purpose**: Three.js particle field background (reuse existing with props)
**Updated Props**:
- `colorPhase?: 'blue' | 'skyBlue' | 'dark'` (new)
- `opacity?: number` (new)

**Behavior**:
- Accepts dynamic color phase from ThemeController
- Particles respond to mouse movement
- No scroll-based animation (Z-axis input replaces scroll)

**File**: `src/app/components/SpaceParticles.tsx` (existing, tweaked)

---

### 6.7 ZDepthIndicator Component (NEW - Optional)
**Purpose**: Debug/UI indicator showing current Z depth
**Display**: Small badge in corner showing "Z: 1500px / Home"
**Updates**: Real-time as camera Z changes
**Production**: Can hide with CSS media query or feature flag

**File**: `src/app/components/ZDepthIndicator.tsx`

---

### 6.8 GlobalZAxisProvider (NEW - Context)
**Purpose**: Centralized state for camera Z, theme, detail mode across all components
**Provides**:
```ts
{
  cameraZ: number;
  focusedSection: string | null;
  detailMode: boolean;
  theme: 'light' | 'transition' | 'dark';
  updateCameraZ: (delta: number) => void;
  enterDetailMode: (sectionId: string) => void;
  exitDetailMode: () => void;
}
```
**File**: `src/app/context/ZAxisContext.tsx`

---

## 7. Integration Steps (Phase-by-Phase)

### Phase 1: Core Navigation (Week 1)
**Goal**: Establish Z-axis input handling and basic camera movement

- [ ] Create `GlobalZAxisProvider` context with basic state (cameraZ, theme)
- [ ] Build `ZAxisNavigator` component:
  - [ ] Capture wheel/trackpad events (prevent default vertical scroll)
  - [ ] Implement camera Z tween with GSAP (0.6s easing)
  - [ ] Add momentum damping for smooth feel
  - [ ] Calculate section visibility based on Z proximity
- [ ] Create `SpaceHero` component (earth.svg + space.svg + particles)
- [ ] Set up `SpaceParticles` with color phase support
- [ ] Build `ThemeController` to interpolate between 3 gradient phases
- [ ] Create `ZDepthIndicator` for debugging
- [ ] Test wheel input and camera movement on desktop

### Phase 2: Section Cards & Detail Mode (Week 1–2)
**Goal**: Implement depth-positioned cards with horizontal detail scrolling

- [ ] Build `SectionCard` component:
  - [ ] Proximity-based reveal logic (proximity = Math.abs(cameraZ - cardZ))
  - [ ] GSAP animations for fade-in/fade-out/blur
  - [ ] Click/touch handling to enter detail mode
- [ ] Build `DetailScroller` component:
  - [ ] Horizontal scroll/swipe between detail views
  - [ ] Smooth scroll-snap between sections
  - [ ] "Go Back" button to exit detail mode
  - [ ] Prevent vertical scroll while in detail mode
- [ ] Define 5 content sections (home, about, services, innovation, contact)
- [ ] Wire up section data into SectionCard props
- [ ] Test detail mode enter/exit transitions
- [ ] Test horizontal scroll doesn't interfere with Z-axis navigation

### Phase 3: Theme & Polish (Week 2–3)
**Goal**: Fine-tune gradients, particles, and visual transitions

- [ ] Tune 3-phase gradient colors:
  - [ ] Phase 1 (Light): White → Light blue
  - [ ] Phase 2 (Transition): Mid tones
  - [ ] Phase 3 (Dark): Deep blue → Black
- [ ] Animate particle color transitions based on Z position
- [ ] Implement glow layer animations (light → deep-blue → void)
- [ ] Add card tone styling (light text/backgrounds in phase 1, dark in phase 3)
- [ ] Optimize image loading (earth.svg, space.svg with priority/lazy)
- [ ] Tune animation easing curves and timings
- [ ] Test theme transitions at all Z boundaries

### Phase 4: Mobile & Accessibility (Week 3–4)
**Goal**: Responsive design and inclusive experience

- [ ] Build mobile-specific interaction:
  - [ ] Swipe gestures for Z-axis navigation (swipe up/down → adjust camera Z)
  - [ ] Gesture controls for detail view (swipe left/right → scroll details)
  - [ ] Ensure touch targets are ≥44px × 44px
- [ ] Implement keyboard navigation:
  - [ ] Arrow keys (up/down) → Adjust camera Z
  - [ ] Arrow keys (left/right) → Scroll detail view
  - [ ] Escape key → Exit detail mode
  - [ ] Enter → Enter detail mode on focused card
- [ ] Accessibility audit:
  - [ ] Alt text for earth.svg, space.svg, card images
  - [ ] ARIA labels for interactive elements
  - [ ] Sufficient color contrast on all text
  - [ ] Test with screen reader
- [ ] Test on real devices (iPhone, Android, tablet)
- [ ] Verify reduced-motion preference is respected

### Phase 5: Testing & Deployment (Week 4)
**Goal**: Quality assurance and production readiness

- [ ] E2E testing:
  - [ ] Z-axis navigation through all sections (0 → 7500px)
  - [ ] Detail mode for each section
  - [ ] Theme transitions at each phase boundary
  - [ ] Mobile gesture controls
- [ ] Performance audit:
  - [ ] Lighthouse scores (>90 on all metrics)
  - [ ] LCP < 2.5s, FID < 100ms, CLS < 0.1
  - [ ] Particle count optimization (don't drop below 60 FPS)
  - [ ] Image optimization (WebP with fallback)
- [ ] Browser compatibility:
  - [ ] Chrome, Firefox, Safari, Edge latest versions
  - [ ] iOS Safari, Chrome on Android
- [ ] Deploy to staging, gather user feedback
- [ ] Final tweaks and production deployment

---

## 8. Performance Optimization

### Asset Optimization
| Asset | Size | Strategy |
|-------|------|----------|
| earth.svg | 6 MB | Load with priority=true; use next/image for optimization |
| space.svg | 1.1 MB | Load immediately (hero backdrop); convert to WebP |
| Particle canvas | N/A | Set pixelRatio clamped to 1.5; disable antialiasing |
| Section images | Variable | Use next/image with blurred placeholder, lazy-load |

### Input Optimization
1. **Wheel Event Throttling**: Debounce/throttle wheel events to prevent excessive updates
   ```ts
   const handleWheel = throttle((e: WheelEvent) => {
     e.preventDefault();
     updateCameraZ(e.deltaY * 0.5);
   }, 16); // ~60 FPS cap
   ```

2. **Camera Tween Duration**: 0.6s GSAP tween smooths abrupt camera jumps
   ```ts
   gsap.to(cameraZ, { value: newZ, duration: 0.6, ease: "sine.inOut" });
   ```

3. **Particle Animation Optimization**:
   - Lazy-load particles (start with 300, add 100 every 500ms until 1200)
   - Set `powerPreference: "high-performance"` on WebGLRenderer
   - Disable antialiasing on low-end devices
   - Reduce pixelRatio to 1.0 on mobile

4. **Component Render Optimization**:
   - Use `React.memo()` on SectionCard to prevent re-renders when camera Z changes slightly
   - Cache computed proximity values (use useCallback)
   - Debounce theme interpolation updates

### Rendering Strategy
1. **Fixed Viewport**: No scroll layout shift; all movement is 3D transform + CSS perspective
2. **Will-change**: Apply to earth.svg, cards during camera transitions
3. **Transform-only animations**: Use `transform` (translate3d) instead of top/left to enable GPU acceleration
4. **Proximity-based visibility**: Hide cards when camera Z is far; skip rendering detail views when not focused

### Mobile-Specific Tweaks
- Particle count: 560 instead of 1200
- Gesture-based input (swipe) instead of wheel events
- Cards maintain 3D perspective but with simpler animations
- Detail scroller uses CSS scroll-snap for native smoothness
- Reduced glow layer complexity on mobile (fewer gradients)

### Lighthouse Targets
- **LCP** (Largest Contentful Paint): < 2.5s (earth.svg or first section title)
- **FID** (First Input Delay): < 100ms (wheel input response)
- **CLS** (Cumulative Layout Shift): < 0.1 (fixed viewport helps)
- **Scroll smoothness**: Maintain 60 FPS during camera transitions and particle animation

---

## 9. File Structure & Output

### New Files to Create
```
src/app/
├── components/
│   ├── SpaceHero.tsx              (Hero section at Z=0 with Earth SVG)
│   ├── ZAxisNavigator.tsx         (Master controller for camera Z & section navigation)
│   ├── SectionCard.tsx            (Individual depth-positioned card with reveal/focus)
│   ├── DetailScroller.tsx         (Horizontal carousel for detail view)
│   ├── ThemeController.tsx        (Gradient/theme interpolation based on Z)
│   ├── SpaceParticles.tsx         (Three.js starfield, updated with color phases)
│   ├── ZDepthIndicator.tsx        (Optional debug indicator)
│   └── GoBackButton.tsx           (Shared button for exiting detail mode)
│
├── context/
│   └── ZAxisContext.tsx           (Global state provider for camera Z, theme, detail mode)
│
├── hooks/
│   ├── useZAxisNavigation.ts      (Hook to use ZAxisContext)
│   ├── useWheelInput.ts           (Hook for wheel event handling with momentum)
│   └── useThemeInterpolation.ts   (Hook for gradient interpolation)
│
├── utils/
│   ├── sectionData.ts            (Define 5 content sections with details)
│   ├── themeColors.ts            (Color palettes for 3 gradient phases)
│   └── zAxisConfig.ts            (Z-depth thresholds, reveal windows, etc.)
│
├── page.tsx                       (Main landing page, orchestrates all components)
└── layout.tsx                     (Global styles, RootLayout with context provider)

public/images/
├── earth.svg                      (Existing, 6 MB)
├── space.svg                      (Existing, 1.1 MB)
├── section1-image.png             (Section card imagery - new)
├── section2-image.png
├── section3-image.png
├── section4-image.png
└── section5-image.png

styles/
└── globals.css                    (Disable vertical scroll, set perspective, etc.)
```

### Modified Existing Files
- **SpaceParticles.tsx** → Add `colorPhase` and `opacity` props
- **AGENTS.md** / **CLAUDE.md** → Document new Z-axis navigation pattern
- **globals.css** → Add `overflow-y: hidden` to prevent vertical scroll
- **layout.tsx** → Wrap page in ZAxisProvider

---

## 10. Content Strategy & Section Copy

### Section Mapping (5 Sections at Fixed Z-Depths)

| Z-Pos | Section | Theme | Tone | Tagline |
|-------|---------|-------|------|---------|
| 1500 | Home | Phase 1 Light | Light | "Explore our core values →" |
| 3000 | About | Phase 1 Light | Light | "Trust at every checkpoint →" |
| 4500 | Services | Phase 2 Trans. | Dark | "Operational security made simple →" |
| 6000 | Innovation | Phase 3 Dark | Dark | "Building the future →" |
| 7500 | Contact | Phase 3 Dark | Dark | "Let's explore together →" |

### Content Structure

**Each Section Contains:**
- **Eyebrow**: Numbered label (01, 02, etc.) + section name
- **Title**: Bold, concise main heading
- **Tagline**: 1-line summary with visual arrow hint ("→")
- **Details (Horizontal View 1)**: Full description + lead image
- **Details (Horizontal View 2)**: Features/benefits list
- **Details (Horizontal View 3)**: CTA + optional secondary image

### Example Section: "Home"
```
Eyebrow: "01 / Mission"
Title: "Speed, Security, Innovation"
Tagline: "Explore our core values →"

Detail View 1:
  Description: "We are at the forefront of providing..."
  Image: Hero product image

Detail View 2:
  Features:
    • Real-time verification
    • Zero-trust architecture
    • Compliance automation

Detail View 3:
  CTA Button: "Learn More"
  Link: /explore-mission
```

### Tone & Visual Pairing
- **Sections 1–2 (Light Tone)**: White backgrounds, dark blue text, light gradients
  - Bright, welcoming, exploratory energy
  - Suitable for mission/vision/values content
- **Sections 3–5 (Dark Tone)**: Dark backgrounds, light text, deep gradients
  - Serious, authoritative, forward-looking
  - Suitable for technical/innovation/closing content

---

## 11. Z-Axis Event Architecture

### Input Handling (No Scroll)
```ts
// In ZAxisNavigator component
window.addEventListener('wheel', (e) => {
  e.preventDefault(); // Block default vertical scroll
  
  const deltaY = e.deltaY;
  const sensitivity = 0.5; // Tuning parameter
  const maxZ = 7500; // Final section Z position
  
  // Update camera Z with momentum
  setCameraZ(z => Math.max(0, Math.min(z + deltaY * sensitivity, maxZ)));
  
  // Dispatch custom event for theme updates
  window.dispatchEvent(new CustomEvent('camera-z-updated', {
    detail: { cameraZ, focusedSection, theme }
  }));
});

// Mobile: Handle swipe gestures
const touchStartY = useRef<number>(0);
window.addEventListener('touchstart', (e) => {
  touchStartY.current = e.touches[0].clientY;
});

window.addEventListener('touchmove', (e) => {
  e.preventDefault(); // Block vertical scroll
  const deltaY = touchStartY.current - e.touches[0].clientY;
  setCameraZ(z => Math.max(0, Math.min(z + deltaY * 0.8, maxZ)));
});
```

### Custom Events (Z-Axis Navigation)
```ts
// Event 1: Camera Z position updated
window.dispatchEvent(new CustomEvent('camera-z-updated', {
  detail: {
    cameraZ: number,           // Current Z position (0-7500px)
    focusedSection: string | null, // "home", "about", etc.
    theme: 'light' | 'transition' | 'dark'
  }
}));

// Event 2: Section focused (enters reveal window)
window.dispatchEvent(new CustomEvent('section-focused', {
  detail: {
    sectionId: string,
    zPosition: number,
    tone: 'light' | 'dark'
  }
}));

// Event 3: Detail mode toggled
window.dispatchEvent(new CustomEvent('detail-mode-toggled', {
  detail: {
    enabled: boolean,
    sectionId: string | null
  }
}));

// Event 4: Theme phase changed
window.dispatchEvent(new CustomEvent('theme-phase-changed', {
  detail: {
    phase: 'light' | 'transition' | 'dark',
    gradient: { start: string, end: string },
    particleColor: string
  }
}));
```

### State Flow (React Context)
```ts
// ZAxisContext provides:
interface ZAxisContextValue {
  cameraZ: number;
  focusedSection: string | null;
  detailMode: boolean;
  theme: 'light' | 'transition' | 'dark';
  
  updateCameraZ: (delta: number) => void;
  enterDetailMode: (sectionId: string) => void;
  exitDetailMode: () => void;
  jumpToSection: (sectionId: string) => void; // Snap camera to section
}

// All components consume via useZAxisNavigation hook
const { cameraZ, focusedSection, detailMode, theme } = useZAxisNavigation();
```

### Theme Interpolation Flow
```ts
// ThemeController watches cameraZ
useEffect(() => {
  const newTheme = getThemeAtZ(cameraZ);
  const newGradient = getGradientAtZ(cameraZ);
  const newParticleColor = getParticleColorAtZ(cameraZ);
  
  // Update CSS variables
  document.documentElement.style.setProperty('--theme-gradient-start', newGradient.start);
  document.documentElement.style.setProperty('--theme-gradient-end', newGradient.end);
  document.documentElement.style.setProperty('--particle-color', newParticleColor);
  
  // Dispatch event for subscribers
  window.dispatchEvent(new CustomEvent('theme-phase-changed', { detail: {...} }));
}, [cameraZ]);
```

---

## 12. Accessibility & SEO

### Accessibility Checklist
- [ ] Alt text for all images (earth.svg, space.svg, section images)
- [ ] Keyboard navigation:
  - [ ] Arrow Up/Down → Adjust camera Z (previous/next section)
  - [ ] Arrow Left/Right → Scroll detail carousel
  - [ ] Escape → Exit detail mode
  - [ ] Enter → Enter detail mode on focused card
  - [ ] Tab → Focus management within cards
- [ ] ARIA labels:
  - [ ] `role="region"` on each SectionCard
  - [ ] `aria-label="Section [N] of 5"` for context
  - [ ] `aria-hidden="true"` on decorative elements (particles, glows)
- [ ] Color contrast:
  - [ ] Light section text: dark blue on white background ≥ 7:1
  - [ ] Dark section text: light text on dark background ≥ 4.5:1
  - [ ] Test with WebAIM Contrast Checker
- [ ] Reduced motion:
  - [ ] Respect `prefers-reduced-motion` media query
  - [ ] Disable particle animation, keep static starfield
  - [ ] Simplify theme gradient transitions
  - [ ] Disable 3D card animations
- [ ] Focus visible:
  - [ ] Clear focus ring on all interactive elements
  - [ ] Sufficient contrast for focus states
- [ ] Screen reader testing:
  - [ ] Test with NVDA, JAWS, VoiceOver
  - [ ] Verify section navigation announcement
  - [ ] Confirm button purposes are clear

### SEO
- [ ] Semantic HTML:
  - [ ] `<h1>` for main title
  - [ ] `<h2>` for section titles
  - [ ] `<article>` or `<section>` for each SectionCard
  - [ ] Proper heading hierarchy
- [ ] Meta tags:
  - [ ] `<title>`: Compelling page title (50-60 chars)
  - [ ] `<meta name="description">`: Brief summary (150-160 chars)
  - [ ] `<meta name="viewport">` for mobile
  - [ ] Open Graph meta (og:title, og:description, og:image, og:url)
  - [ ] Twitter Card meta (twitter:card, twitter:title, etc.)
- [ ] Structured data:
  - [ ] Schema.org Organization markup (JSON-LD)
  - [ ] LocalBusiness schema if applicable
  - [ ] BreadcrumbList schema for section hierarchy
- [ ] Social sharing:
  - [ ] Meaningful og:image (1200x630px, <5MB)
  - [ ] Social preview test via Meta Debugger, Twitter Validator
- [ ] Performance signals:
  - [ ] Avoid layout shift (CLS)
  - [ ] Fast LCP (earth.svg or first section)
  - [ ] Responsive design (mobile-friendly)
  - [ ] HTTPS required

---

## 13. Success Metrics

### Performance
- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1
- **Scroll smoothness**: 60 FPS maintained during scroll

### User Engagement
- **Scroll depth**: Track % of users reaching final card
- **Section dwell time**: Average seconds per card
- **CTA clicks**: Conversion rate on "Explore More", "Contact Us", etc.
- **Mobile vs desktop**: Separate analytics for responsiveness

---

## 14. Deployment Checklist

- [ ] Environment variables set (API endpoints, analytics keys)
- [ ] DNS records configured (domain pointing to vercel.app or custom)
- [ ] Performance tested on real devices (iPhone, Android, tablet)
- [ ] Cross-browser tested (Chrome, Firefox, Safari, Edge)
- [ ] Lighthouse audit passing (>90 on Perf, Accessibility, Best Practices, SEO)
- [ ] Error tracking enabled (Sentry or similar)
- [ ] Analytics integrated (Google Analytics, Mixpanel)

---

## 15. Future Enhancements

- **Interactive 3D Earth**: Replace static earth.svg with Three.js rotating globe; add rotation controls
- **Sound Design**: Ambient space music that shifts with theme phases; spatial audio for interactions
- **Particle Cursor Interaction**: User cursor deforms/attracts particle field in real-time
- **Section Analytics**: Track Z-depth dwell time, detail view engagement, section exit points
- **Localization**: Support multiple languages with RTL layouts; auto-detect via Accept-Language
- **Video Background**: Replace space.svg with looped space travel video (lazy-loaded)
- **Advanced Gestures**: Pinch-zoom for detail card content, rotate device tilt for particle field
- **Accessibility Enhancements**: Voice control ("Go to services"), haptic feedback on mobile
- **Dynamic Imagery**: Load section-specific background gradients from API, A/B test visuals
- **Export/Print**: "Save as PDF" or "Share section" functionality with social cards

---

## Appendix: Key Dependencies

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "gsap": "^3.12.2",
    "three": "^r156.0.0",
    "framer-motion": "^11.0.0",
    "typescript": "^5.2.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.3.0",
    "postcss": "^8.4.30",
    "autoprefixer": "^10.4.0",
    "@types/react": "^18.0.0",
    "@types/node": "^20.0.0"
  }
}
```

**Optional (for enhanced features)**:
- `react-use-gesture` or `react-spring` for advanced gesture handling
- `zustand` or `jotai` as alternative state management (if context becomes complex)
- `sentry` for error tracking

---

## Notes for Implementation

### Best Practices
1. **Disable Scroll Early**: In `globals.css`, set `overflow-y: hidden; overflow-x: hidden;` immediately to prevent any vertical scroll
2. **Test on Real Devices**: Wheel event behavior differs between trackpad, mouse wheel, and mobile; test all
3. **Momentum Handling**: Add inertia/momentum damping to camera Z movement for natural feel
4. **Theme Consistency**: Use CSS variables (--theme-gradient-start, etc.) to keep colors consistent across components
5. **Error Boundaries**: Wrap each SectionCard in error boundary to prevent particle field crashes

### Common Pitfalls to Avoid
- **Vertical Scroll Leak**: Ensure `e.preventDefault()` fires before React re-render; consider `passive: false`
- **Janky Transitions**: Use `will-change: transform` sparingly and remove after animation ends
- **Detail Mode Z-Lock Lag**: Cache focused section ID in context to prevent re-calculation on every wheel event
- **Particle Performance**: Monitor FPS; if < 60, reduce particle count or disable on low-end devices
- **Mobile Touch Conflicts**: Test that swipe gestures don't conflict with OS native gestures (iOS edge swipe)

### Testing Checklist
- [ ] Desktop: Wheel scroll, trackpad, keyboard arrows
- [ ] Mobile: Swipe gestures, touch, keyboard
- [ ] Accessibility: Keyboard-only navigation, screen reader
- [ ] Performance: Lighthouse audit (all sections), 60 FPS during transitions
- [ ] Cross-browser: Chrome, Firefox, Safari, Edge latest + 1 previous
- [ ] Edge cases: Rapid wheel events, detail mode spam clicks, browser zoom levels

### Iteration Strategy
1. **MVP Phase 1**: Hero + 2 sections (home, about) + basic Z-axis navigation
2. **MVP Phase 2**: Full 5 sections + detail scrolling + theme transitions
3. **Polish Phase**: Mobile gestures, keyboard nav, accessibility, performance tuning
4. **Launch Phase**: Analytics integration, error tracking, production deployment

---

**Status**: Ready for Phase 1 Implementation  
**Last Updated**: 2026-08-19  
**Maintainer**: @umarsuhail

---

## Quick Reference: Z-Axis Navigation vs Traditional Scroll

| Aspect | Traditional Scroll | Z-Axis Navigation |
|--------|-------------------|-------------------|
| **Input** | Mouse wheel / trackpad | Mouse wheel / trackpad |
| **Vertical Scroll** | Enabled | Disabled |
| **Page Layout** | Continuous (1100vh+) | Fixed viewport |
| **Camera Movement** | Page position (Y) | Depth position (Z) |
| **Section Visibility** | Scroll position triggers | Z-proximity triggers |
| **Detail Exploration** | Vertical scroll within card | Horizontal scroll within card |
| **Return from Detail** | Scroll up | Click "Go Back" button |
| **Mobile Interaction** | Vertical swipe | Vertical swipe (Z-axis), horizontal swipe (detail) |
| **Performance Concern** | Scroll jank, layout shift | Wheel event frequency, particle animation |
