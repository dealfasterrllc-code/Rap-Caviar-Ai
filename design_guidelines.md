# Rap Caviar AI - Design Guidelines

## Design Approach

**Reference-Based Approach: Suno AI + Spotify/Music Production Tools**

Drawing inspiration from Suno AI's dark, modern interface combined with professional DAW aesthetics (Ableton, FL Studio) and music streaming platforms (Spotify, Apple Music). The design prioritizes creative empowerment with accessible, intuitive controls for both beginners and professionals.

**Core Design Principles:**
- **Dark-first aesthetic** optimized for extended creative sessions
- **Visual hierarchy** that guides users from creation → processing → export
- **Progressive disclosure** - simple by default, powerful when needed
- **Real-time feedback** - always show what's happening during processing

---

## Typography

**Font Families:**
- Primary: Inter or DM Sans (clean, modern sans-serif for UI)
- Headings: Montserrat or Poppins (bold, impactful for titles)
- Code/Technical: JetBrains Mono (for logs, technical details)

**Hierarchy:**
- Hero headlines: 48-64px, bold weight
- Section titles: 32-40px, semibold
- Card titles: 20-24px, medium
- Body text: 16px, regular
- Technical/metadata: 12-14px, medium

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24, 32

**Grid Strategy:**
- Dashboard: Asymmetric 2-column (70/30 split for main content + sidebar)
- Creation modes: Full-width with centered constraints (max-w-4xl)
- Variant cards: 2-3 column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Export center: 4-column grid for download options

**Container Strategy:**
- Full-bleed sections with inner max-w-7xl containers
- Card-based layouts with subtle elevation
- Sticky navigation and progress bars during processing

---

## Component Library

### Navigation
**Main Navigation:**
- Fixed top navbar with logo left, user profile/credits right
- Tab navigation for modes: Create / Library / Export
- Floating bottom mobile nav for key actions

### Creation Interface

**Mode Toggle (Prominent):**
- Large segmented control: "Text Prompt" | "Freestyle Upload" | "Live Record"
- Visual icons for each mode
- Smooth animated transitions between modes

**Text Prompt Mode:**
- Large, centered textarea (min-height: 120px)
- Character counter and style suggestions below
- Genre/mood pills for quick selection
- Advanced options collapsible panel (tempo, key, instruments)

**Freestyle Upload Mode:**
- Drag-and-drop zone with file type icons (WAV, MP3, FLAC)
- Multi-file upload grid showing:
  - Waveform thumbnail
  - File name, size, duration
  - Role selector (Vocal 1, Vocal 2, Beat, Reference)
  - Delete action
- Voice reference upload with consent checkbox prominently displayed

**Live Recording Interface:**
- Large circular VU meter (center stage)
- Peak/RMS level indicators
- Recording mode toggle: "Headphone" | "Room"
- Timer and waveform preview during recording
- Multi-track recording support (layered waveforms)

### Processing & Monitoring

**Job Queue Card:**
- Horizontal progress bar with percentage
- Step-by-step status indicators (icons + labels):
  - Uploading → Analyzing → Separating → Processing → Mastering → Exporting
- Real-time streaming logs (terminal-style, scrollable)
- Collapsible diagnostics panel (JSON outputs)

**Variant Preview Grid:**
- 5 cards for Authentic, Hybrid, Polished, Raw, Club
- Each card contains:
  - Variant name and LUFS target badge
  - Mini waveform visualization
  - Play/pause button overlay
  - Download individual variant button
- Sticky audio player bar for A/B comparison
- Visual indicator for currently playing variant

### Waveform Visualizations
- Full-width waveform with timeline markers
- Stereo dual-channel display
- Spectral frequency overlay option
- Zoom/pan controls
- Diarization segments color-coded per speaker

### Export Center

**Download Section:**
- Primary "Download All" CTA button (large, prominent)
- Grid of download options:
  - Master tracks (WAV/MP3 for each variant)
  - Stems ZIP
  - Waveform images (PNG)
  - Clip exports (15s/30s for social media)
  - Analysis JSONs
- File size and format indicators
- Batch select checkboxes

### Forms & Controls
- Modern text inputs with floating labels
- Range sliders for audio parameters (gain, pan, EQ)
- Toggle switches for on/off options
- Radio buttons for exclusive choices (variant selection)
- Dropdown menus for advanced settings

### Data Display
- Metrics dashboard cards:
  - LUFS values with target indicators
  - True peak meters
  - SNR ratios
  - Processing time
- JSON viewer with syntax highlighting for technical users

### Overlays
- Modal dialogs for consent flows (voice cloning)
- Toast notifications for job status updates
- Loading overlays with animated audio waveforms

---

## Images

### Hero Section (Homepage/Landing)
**Large hero image**: Full-width, 80vh height
- Image description: Professional recording studio setup with modern equipment, LED lights in vibrant tones, artist at mixing console with headphones
- Overlaid elements: Blurred-background buttons, headline text with high contrast
- Alternative: Abstract visualization of sound waves merging with AI neural network patterns

### Feature Sections
**Feature cards with supporting imagery:**
- Multi-voice processing: Image of multiple artists in a recording booth
- Waveform analysis: Screenshot of detailed waveform with annotations
- Variant preview: Side-by-side comparison of audio spectrum visualizations
- Voice cloning: Abstract representation of voice patterns being analyzed

### Dashboard/Library
**Album/track artwork placeholders:**
- User-generated content thumbnails
- Waveform-generated artwork as fallback
- Trending/featured section with curated imagery

---

## Key Screen Layouts

### 1. Dashboard (Post-Login)
- Top nav with credits display
- Left sidebar: Recent projects, templates
- Main area: 
  - Quick create cards (3 large action cards)
  - Recent jobs list with status
  - Trending community freestyles (if applicable)

### 2. Creation Studio
- Full-screen immersive experience
- Top: Mode selector + settings
- Center: Input interface (changes per mode)
- Bottom: Generate/Process CTA button (always visible)

### 3. Processing View
- Split layout:
  - Left (60%): Live waveform visualization + logs
  - Right (40%): Job queue, estimated time, current step details

### 4. Results/Export Page
- Top: Final master player with waveform
- Middle: Variant comparison grid (5 cards)
- Bottom: Export options and sharing tools

---

## Animation Strategy

**Use sparingly, purposefully:**
- Waveform animations during processing (pulsing, reactive)
- Smooth mode transitions (fade + slide)
- Progress bar fills and step completions
- Hover states on cards (subtle lift + glow)
- Loading states: Audio-reactive spinners or equalizer bars

**Avoid:** Heavy scroll animations, unnecessary transitions, distracting particle effects

---

## Accessibility

- High contrast text on all backgrounds
- Keyboard navigation for all controls
- ARIA labels for audio players and controls
- Focus indicators on interactive elements
- Screen reader descriptions for waveforms and visual meters
- Captions/transcripts for any tutorial videos

---

## Responsive Behavior

**Mobile (< 768px):**
- Single column layouts
- Stacked variant cards
- Simplified waveform displays
- Bottom navigation bar
- Collapsible advanced options

**Tablet (768-1024px):**
- 2-column grids
- Side-by-side upload and settings
- Optimized touch targets (min 44px)

**Desktop (> 1024px):**
- Full 3-column variant grids
- Side-by-side waveform comparisons
- Expanded control panels
- Multi-panel layouts