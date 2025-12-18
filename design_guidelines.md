# Design Guidelines: Vibe Code Platform with Trigger.dev + e2b

## Design Approach

**Selected Approach**: Design System-based (Material Design + Linear aesthetics)  
**Rationale**: Developer productivity tool requiring maximum usability, information density, and functional clarity. This is a code execution platform where performance and workflow efficiency are paramount.

**Key Principles**:
- Function over form - every pixel serves a purpose
- Minimal cognitive load - clear visual hierarchy for complex information
- Responsive density - adapt information presentation to viewport
- Developer-first ergonomics - optimized for extended use sessions

---

## Core Design Elements

### A. Typography

**Font Stack**: 
- **UI Text**: Inter (via Google Fonts CDN)
- **Code/Monospace**: JetBrains Mono (via Google Fonts CDN)

**Hierarchy**:
- **H1 (Page Title)**: `text-2xl font-semibold` - Top navigation/branding
- **H2 (Section Headers)**: `text-lg font-medium` - Panel titles (Chat, Files, Console)
- **H3 (Component Labels)**: `text-sm font-medium` - File names, tool names
- **Body (Primary)**: `text-sm` - Chat messages, UI labels
- **Code/Terminal**: `text-xs font-mono` - Console output, code snippets
- **Captions/Meta**: `text-xs opacity-70` - Timestamps, status indicators

### B. Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, and 8**
- `p-2, p-4, p-6, p-8` for padding
- `gap-2, gap-4, gap-6` for grid/flex spacing
- `space-y-4` for vertical stacking

**Grid Structure**:
```
Desktop (lg+): 3-column layout
- Left: Chat interface (30%, min-w-80)
- Center: Code/File preview (50%, flexible)
- Right: Console + File explorer (20%, min-w-64)

Tablet (md): 2-column layout
- Main: Chat + Preview (70%)
- Sidebar: Collapsible panel for Files/Console (30%)

Mobile (base): Single column stack
- Tabbed interface: Chat | Preview | Files | Console
```

**Component Spacing**:
- Panel padding: `p-4` (mobile), `p-6` (desktop)
- Between components: `gap-4`
- Section breaks: `mb-6` or `space-y-6`

### C. Component Library

#### 1. **Navigation Header**
- Fixed top bar (`sticky top-0 z-50`)
- Height: `h-14`
- Contains: Logo, Model selector dropdown, Settings icon
- Border bottom: `border-b`

#### 2. **Chat Interface Panel**
- Scrollable message area with auto-scroll to bottom
- Message bubbles:
  - User: Aligned right, `max-w-[80%]`, `rounded-2xl`, `px-4 py-3`
  - Assistant: Aligned left, full width for code blocks
  - Tool calls: Compact status cards, `rounded-lg`, `p-3`, icon + label
- Input area: Fixed bottom, `sticky bottom-0`, textarea with `min-h-[44px]`, submit button
- Spacing between messages: `space-y-4`

#### 3. **File Explorer Tree**
- Hierarchical tree structure with indent levels (`pl-4` per level)
- File/folder items:
  - Height: `h-8`
  - Icon + filename layout: `flex items-center gap-2`
  - Hover state highlight
  - Selected file: distinct background treatment
- Collapsible folders with chevron icons (Heroicons)
- Action buttons: `h-6 w-6` icon buttons for create/delete

#### 4. **Code Preview Area**
- Two modes: Live preview (iframe) + Code editor view
- Tab switcher at top: `h-10`, pills design
- Preview iframe: Full area, `w-full h-full`, `border rounded-lg`
- Code blocks: Syntax highlighting, line numbers, `p-4`, `rounded-lg`
- File tabs: Horizontal scroll if many files, close button per tab

#### 5. **Console/Logs Panel**
- Terminal-style output area
- Log entries: `text-xs font-mono`, `py-1`, icon per log type
- Auto-scroll to latest log
- Clear button: Top-right corner, `text-xs`
- Max height with overflow scroll

#### 6. **Tool Call Status Cards**
- Compact horizontal cards: `flex items-center justify-between`
- Left: Icon (Heroicons) + Tool name + description
- Right: Status indicator (spinner/checkmark/error icon)
- Padding: `p-3`, `rounded-lg`
- Expandable details: Click to show full output

#### 7. **Model Selector Dropdown**
- Trigger button: `h-9`, `px-3`, model name + chevron
- Dropdown panel: `rounded-lg`, `p-2`, list of models
- Radio selection pattern, checkmark for selected
- Model options: GPT-4o, GPT-5, etc.

#### 8. **Empty States**
- Centered layouts: `flex items-center justify-center`
- Icon + message: `space-y-2`, icon size `h-12 w-12`
- Example prompts: Grid of suggestion cards, `rounded-lg`, `p-4`, hover effect
- Padding around content: `p-8`

---

## Icons

**Library**: Heroicons (via CDN)

**Key Icons**:
- Chat: ChatBubbleLeftIcon
- Files: DocumentIcon, FolderIcon, ChevronRightIcon
- Console: CommandLineIcon
- Play/Execute: PlayIcon
- Settings: Cog6ToothIcon
- Status: CheckCircleIcon, XCircleIcon, ClockIcon
- Model: CpuChipIcon

---

## Responsive Behavior

**Breakpoints**:
- Mobile: `base` (< 768px) - Single column, tabbed navigation
- Tablet: `md` (768px+) - 2-column hybrid
- Desktop: `lg` (1024px+) - Full 3-column layout

**Panel Toggles**:
- Mobile: Bottom tab bar for switching panels
- Tablet: Collapsible right sidebar with hamburger icon
- Desktop: Always visible, resizable panels (optional drag handle)

---

## Animations

**Minimal, Functional Only**:
- Message appearance: Fade in (200ms) for new chat messages
- Tool status transitions: Spinner rotation, checkmark scale (subtle)
- Panel collapse/expand: `transition-all duration-300 ease-in-out`
- Hover states: `transition-colors duration-150`

**Avoid**: Decorative animations, scroll-triggered effects, complex transitions

---

## Accessibility

- Keyboard navigation: Tab through all interactive elements
- Focus indicators: `ring-2` on focus
- ARIA labels for icon-only buttons
- Screen reader announcements for tool execution status
- Semantic HTML: `<nav>`, `<main>`, `<aside>`, `<article>`

---

## Images

**No hero images required** - This is a functional application, not marketing.

**Icon usage only**: All visuals are icons from Heroicons representing file types, tools, and status.