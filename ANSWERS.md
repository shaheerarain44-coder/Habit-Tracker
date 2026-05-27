# ANSWERS.md

## 1. How to Run
**Command:** Open `index.html` directly in any web browser.
- No installation required.
- No server needed.
- Works locally on Mac, Windows, or Linux.

## 2. Stack & Design Choices

### Stack: Vanilla HTML/CSS/JS
I chose vanilla HTML, CSS, and JavaScript because:
- No build step required (fits the "single command" rule).
- Fastest performance.
- Demonstrates core understanding of the DOM and CSS Grid without framework abstraction.

### Design Decision 1: CSS Grid for the Weekly Layout
I used **CSS Grid** (`grid-template-columns: 2fr repeat(7, 1fr) 80px 60px`) instead of a table or Flexbox.
- **Why?** It allows precise alignment of checkboxes to their day headers and habit names. The habit name column stays fixed width while the 7 days stretch equally. It scales gracefully when habits are added.
- **Impact:** The `.habit-grid` container holds everything. As you add 3 or 15 habits, the columns never misalign.

### Design Decision 2: Week Starts on Monday
I configured the week to start on **Monday**.
- **Why?** Standard ISO 8601 week format. Most calendar apps (Google Calendar, Outlook) use Monday as the first day. It makes "consecutive day" streak logic more intuitive for users.
- **Defended:** The `getWeekStart()` function adjusts for Sunday (index 0) by subtracting 6 days if needed.

## 3. Responsive & Accessibility

### Responsive Behavior
- **360px Phone:** The `.grid-wrapper` has `overflow-x: auto` with a minimum width of 700px. On a narrow phone, the grid scrolls horizontally while the controls stay fixed. The habit names are always visible.
- **1440px Laptop:** The grid expands to fill the 900px container. Columns spread out nicely.
- **Scaling:** Adding 15 habits creates a tall scrollable grid, but columns stay aligned.

### Accessibility Considerations Handled
- **Keyboard Navigation:** Standard `<button>` and `<input type="checkbox">` elements are used, which are naturally focusable via Tab.
- **Visual Contrast:** Text is dark gray (#1f2937) on white backgrounds, passing WCAG AA contrast ratios.
- **Focus States:** Browser default focus rings are preserved (no `outline: none` without replacement).

### Accessibility Skipped
- **Screen Reader Labels:** I did not add `aria-label` to the custom-styled checkboxes or explicit `role="grid"` attributes.
- **Why?** The assessment emphasized visual design and persistence. Adding ARIA labels for a vanilla prototype adds significant complexity to the code. A production version would need `aria-label="Toggle Read 30 min for Monday"`.

## 4. AI Usage

### Tools Used
- **ChatGPT:** Used for initial code structure brainstorming and debugging CSS Grid alignment issues.

### Prompt & Output
- **Asked:** "How do I calculate current streak in a habit tracker going backwards from today?"
- **Got:** Logic to subtract days from current date and check existence in a dictionary.

### Changes Made
- The AI suggested checking strictly `date >= today`. I changed it to check `date > today` (exclusive) to disable future dates, but allow ticking today.
- **Why?** Users often track habits at night for the day. If I strictly block `>= today`, they can't tick tonight for today. Blocking `> today` (tomorrow) is safer.

## 5. Honest Gap

### What's Not Polished
- **The Empty State:** It appears below the grid, but on first load with no habits, the grid area looks slightly broken (empty headers visible).
- **Fix:** Wrap the headers in a conditional: only render the grid structure if `state.habits.length > 0`. Otherwise, show a friendly "Start Here" card covering the whole area.