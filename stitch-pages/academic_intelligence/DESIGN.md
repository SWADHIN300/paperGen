---
name: Academic Intelligence
colors:
  surface: '#fff7f9'
  surface-dim: '#e0d8db'
  surface-bright: '#fff7f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#faf1f4'
  surface-container: '#f4ecef'
  surface-container-high: '#efe6e9'
  surface-container-highest: '#e9e0e3'
  on-surface: '#1e1a1d'
  on-surface-variant: '#4e444b'
  inverse-surface: '#332f32'
  inverse-on-surface: '#f7eef2'
  outline: '#7f747b'
  outline-variant: '#d1c3cb'
  surface-tint: '#795273'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#2f0f2d'
  on-primary-container: '#a1769a'
  inverse-primary: '#e8b8de'
  secondary: '#6c538f'
  on-secondary: '#ffffff'
  secondary-container: '#d7bafe'
  on-secondary-container: '#5f4782'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#0f1d26'
  on-tertiary-container: '#778690'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd7f5'
  primary-fixed-dim: '#e8b8de'
  on-primary-fixed: '#2f0f2d'
  on-primary-fixed-variant: '#5f3a5a'
  secondary-fixed: '#eddcff'
  secondary-fixed-dim: '#d7bafe'
  on-secondary-fixed: '#260c47'
  on-secondary-fixed-variant: '#533b75'
  tertiary-fixed: '#d5e5f0'
  tertiary-fixed-dim: '#b9c9d4'
  on-tertiary-fixed: '#0f1d26'
  on-tertiary-fixed-variant: '#3a4952'
  background: '#fff7f9'
  on-background: '#1e1a1d'
  surface-variant: '#e9e0e3'
typography:
  display-lg:
    fontFamily: DM Serif Display
    fontSize: 48px
    fontWeight: '400'
    lineHeight: '1.1'
  h1:
    fontFamily: DM Serif Display
    fontSize: 32px
    fontWeight: '400'
    lineHeight: '1.2'
  h2:
    fontFamily: DM Serif Display
    fontSize: 24px
    fontWeight: '400'
    lineHeight: '1.3'
  h3:
    fontFamily: DM Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  body-rt:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  mono-label:
    fontFamily: DM Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: '1.0'
    letterSpacing: 0.02em
  mono-marks:
    fontFamily: DM Mono
    fontSize: 15px
    fontWeight: '600'
    lineHeight: '1.0'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  sidebar_width: 360px
  max_content_width: 1200px
  gutter: 24px
  section_padding: 32px
  container_margin: auto
---

## Brand & Style

This design system establishes a visual language that bridges the gap between traditional academic rigor and cutting-edge artificial intelligence. The personality is authoritative, organized, and precise, designed to inspire confidence in educators and administrators. 

The aesthetic follows a **Corporate / Modern** approach with editorial influences. It utilizes a sophisticated "paper-like" palette to evoke the physical medium of examinations while leveraging deep, scholarly purples to signal the power of the AI backend. The interface prioritizes clarity and focus, minimizing distractions to facilitate the complex task of curriculum mapping and question generation.

## Colors

The color strategy uses a "Deep Academic" palette. The primary and secondary deep purples are reserved for structural UI elements like the sidebar and primary navigation, providing a grounded, serious frame for the content. 

The background uses a light cream tone to reduce eye strain and mimic high-quality stationery. The soft terracotta accent serves as a functional signifier for sectioning and structural hierarchy. Bloom's Taxonomy levels use a specific semantic palette of soft, de-saturated backgrounds with high-contrast text to ensure legibility without over-powering the primary examination text.

## Typography

The typographic system utilizes a tri-font approach to differentiate between intent and content:
- **DM Serif Display** is used for high-level headers and the final examination view, lending an air of tradition and formal authority.
- **DM Sans** provides a clean, neutral, and highly readable interface for configuration and general UI tasks.
- **DM Mono** is utilized for technical metadata, marks, and unique identifiers, ensuring that numerical data stands out from the prose.

In "Print View," the interface should transition exclusively to serif typography for the body text to match standard university formatting.

## Layout & Spacing

The layout utilizes a strict two-column configuration. 
1. **The Configuration Sidebar:** A fixed-width (360px) panel on the left, using a dark background (`#190019`) to house AI controls, filters, and taxonomy settings.
2. **The Preview Canvas:** A fluid area that centers the "Paper" view. The paper itself should maintain a standard A4 aspect ratio within the digital space.

Spacing follows an 8px grid system. Section headers within the canvas are defined by a 4px left border in terracotta and a light cream background to create distinct visual breaks between question groups.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** rather than aggressive shadowing. 
- The sidebar is the lowest layer (Level 0), appearing deeply recessed due to its dark color.
- The main background (Light Cream) sits above the sidebar.
- The "Examination Paper" is treated as the primary active surface, appearing slightly elevated using a very soft, diffused ambient shadow (5% opacity, #190019) to suggest a physical sheet of paper resting on a desk.
- Configuration cards and modals use low-contrast outlines in `#dfb6b2` to maintain a flat, professional profile without losing structural definition.

## Shapes

The shape language is conservative and precise. A "Soft" (`0.25rem`) corner radius is applied to buttons, input fields, and taxonomy badges. This creates a modern feel that remains institutional.

Difficulty bars use a rounded-pill shape for their containers, while the internal fills should have a sharp right edge as they animate from left to right, indicating progress and quantity accurately.

## Components

### Bloom's Taxonomy Badges
Small, rectangular chips with `rounded-sm` corners. Use the semantic background and text colors defined in the color section. These are visible during the "Editor" phase but automatically hidden in "Print View."

### Section Headers
Components spanning the full width of the paper canvas. They feature a `#dfb6b2` 4px solid left border, a background slightly darker than the paper cream, and use `DM Serif Display` for the title.

### Difficulty Bars
Horizontal meters with a light grey track. The fill color (Green/Amber/Red) should animate on load or when a question is modified. 

### Shimmer Loading
When the AI is generating content, utilize a skeleton state with a two-tone cream gradient. The shimmer should move at a slow, deliberate pace to reflect the "thoughtful" nature of academic generation.

### Input Fields
Minimalist design with a bottom-border only in the primary dark purple, becoming a full-border focus state. Labels should use `DM Mono` for a technical, data-entry feel.

### Print-Friendly View
A specialized state that strips all UI chrome (sidebar, badges, difficulty bars). It forces a white background, black text, and shifts all typography to a serif-primary stack for professional printing.