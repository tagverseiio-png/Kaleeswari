# Kaleeswari Tea House - Project Documentation

This document serves as the central source of truth for the Kaleeswari Tea House frontend application. It details the project structure, UI concepts, data flow, and instructions for AI models modifying the codebase. 

**Note to AI Models:** Before making any changes to the UI flow, component logic, or styling, refer to the "Concept & Design Philosophy" and "Data Flow & State Management" sections to ensure consistency. If you modify a file's purpose or add new files, you **MUST** update the "File Directory & Descriptions" section of this document.

---

## 1. Concept & Design Philosophy

**Brand Identity:**
"Kaleeswari Tea House" represents a luxury, heritage brand blending traditional Madras Chai culture with contemporary elegance. The aesthetic is "Royal," "Serene," and "Handcrafted."

**Visual Style:**
- **Color Palette:** Deep Reds (`red-950`, `red-900`) for text/accents, Warm Creams (`#FEFBF6`, `#FFF8F0`) for backgrounds, and Amber (`amber-600/700`) for highlights. 
- **Typography:** Strong use of Serif fonts for headings to evoke tradition/class, and Sans-serif for body text for readability.
- **Animations:** The UI relies heavily on smooth, slow-motion entrances. Key animations include `fadeInUp`, `lineGrow`, `kenBurns` (image zoom), and scroll-triggered reveals. The feel should be unhurried and fluid.

**User Experience (UX):**
- **Navigation:** Seamless, single-page transitions without full browser reloads. 
- **Interaction:** Micro-interactions (hover states, underline reveals) are subtle but precise.
- **Shopping:** Frictionless "Add to Bag" experience with a slide-out drawer, keeping the user immersed in the page context.

---

## 2. File Directory & Descriptions

### Core Configuration
- **`src/main.tsx`**: The application entry point. Renders the `App` component into the DOM wrapped in `StrictMode`.
- **`src/vite-env.d.ts`**: TypeScript definitions for Vite client types.
- **`src/index.css`**: Global styles and Tailwind CSS directive imports (`@tailwind base`, etc.).

### Root Logic
- **`src/App.tsx`**: The backbone of the application.
    - **Responsibilities:** 
        1. **Router:** Implements a custom state-based router (`currentPage` state) instead of an external library to switch between Home, Menu, About, and Contact views.
        2. **Global State Manager:** Holds the "Source of Truth" for the Shopping Cart (`cartItems`), Notification system (`notification`), and Menu open state.
        3. **Layout:** Wraps pages with `Navbar`, `Footer`, and `CartDrawer`.
        4. **Global Styles:** Injects dynamic `<style>` tags for custom keyframe animations (`fadeInUp`, `lineGrow`, etc.).

### Components (`src/components/`)
- **`Navbar.tsx`**:
    - Responsive navigation bar. 
    - Changes appearance on scroll (transparent to solid background).
    - Handles mobile menu toggling and provides access to the Cart.
    - **Props:** Accepts navigation handlers and cart counts from `App.tsx`.
- **`Footer.tsx`**:
    - Static footer displaying brand heritage, social links, and legal links.
- **`CartDrawer.tsx`**:
    - A slide-out sidebar overlay (`z-[70]`) displaying selected items.
    - Handles logic for calculating totals, removing items, and updating quantities.
    - **UX:** Appears when the cart icon is clicked or an item is added.
- **`Button.tsx`**:
    - A reusable, styled button component.
    - **Variants:** `primary` (solid), `secondary` (transparent), `outline`, and `icon`.
    - Features a complex hover animation with a sliding background.
- **`RevealOnScroll.tsx`**:
    - A wrapper component using the `IntersectionObserver` API.
    - **Function:** Adds a fade-in and slide-up animation to its children when they enter the viewport.
- **`SectionHeading.tsx`**:
    - Standardized component for page titles (e.g., "The Collection", "Get in Touch").
    - Composes `RevealOnScroll` for consistent entrance animations.

### Pages (`src/pages/`)
- **`HomePage.tsx`**:
    - The landing view.
    - **Key Sections:** Hero (large image + text animations), Quote/Philosophy section, and a preview of Signature Blends.
    - **Logic:** Uses local state to trigger entrance animations after the component mounts.
- **`MenuPage.tsx`**:
    - Displays the full catalogue of items.
    - **Logic:** Implements category filtering (`Signature`, `Chilled`, `Pairings`) using local state.
- **`AboutPage.tsx`**:
    - Static content page telling the brand story ("Heritage").
    - heavily utilizes `RevealOnScroll` for storytelling elements.
- **`ContactPage.tsx`**:
    - Displays contact info and a functional-looking form.

### Data (`src/data/`)
- **`menuItems.ts`**:
    - Contains the hardcoded database of products (`MenuItem[]`).
    - Exports the brand `logoUrl`.
    - **Types:** Defines the `MenuItem` interface used across the app.

---

## 3. UI Flow & Navigation Logic

1.  **Routing:** 
    - The app does **not** use `react-router-dom`.
    - `App.tsx` maintains a string state `currentPage` ('home' | 'menu' | 'about' | 'contact').
    - When a user clicks a link in `Navbar`, `onNavigate` is called, updating this state.
    - `App.tsx` conditionally renders the corresponding Page component based on this string.

2.  **Shopping Cart Flow:**
    - **Add:** User clicks "Add" in `MenuPage` -> calls `onAddToCart` passed from `App.tsx` -> Updates `cartItems` state in `App` -> Opens `CartDrawer` -> Shows Notification.
    - **View:** `Navbar` displays `cartCount`. Clicking "Bag" sets `isCartOpen` to true.
    - **Modify:** `CartDrawer` receives functions to increment/decrement/remove items, which modify the parent state in `App.tsx`.

---

## 4. Instructions for AI Models (Code Modification)

If you are asked to modify this project, follow these strict guidelines:

1.  **Preserve the aesthetic:** Do not introduce standard Bootstrap/Material UI elements. Use the existing Tailwind utility classes and the custom `Button` component to maintain the "Luxury" look.
2.  **State Management:** If adding a new global feature (e.g., User Login), lift the state to `App.tsx` and pass it down via props, consistent with the current architecture. Do not introduce Redux/Context unless explicitly requested for complex features.
3.  **Routing:** If adding a new page:
    - Create the file in `src/pages/NewPage.tsx`.
    - Add a new literal type to the `currentPage` state logic in `App.tsx`.
    - Add the conditional rendering logic in the `main` block of `App.tsx`.
    - Update `Navbar` to include a link to the new page.
4.  **Data:** If modifying products, edit `src/data/menuItems.ts`. Ensure the `id` is unique and the `category` matches existing union types (or update the types).
5.  **Documentation:** If you create a new component or change the flow, **YOU MUST** append the changes to this `gemini.md` file so future context is preserved.
