# Dojo NG component reference

First-pass API reference for the Dojo NG web components, generated from source. For conventions (naming, `--dj-*` theming tokens, events, the WCAG 2.2 AA / mobile requirements) see `component-conventions.md`; for theming see `theming-proposal.md`; for state/data see `state-and-framework-analysis.md`.

Usage: import a package to register its tag, then use it. Example:

```html
<script type="module">import "@dojo-ng/button";</script>
<dj-button kind="outlined">Save</dj-button>
```

In the property tables, **Attribute** is the HTML attribute name (↻ = reflected to the DOM); a dash means the property is set in JavaScript only. Components also expose CSS `part`s for `::part()` styling.


## Form controls


### `<dj-button>` · `@dojo-ng/button`

The foundational button.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `disabled` | disabled ↻ | `boolean` | `false` |
| `kind` | kind ↻ | `ButtonKind` | `"contained"` |
| `type` | type | `ButtonType` | `"button"` |
| `name` | name | `string` | — |
| `value` | value | `string` | — |
| `label` | label | `string` | — |
| `iconPosition` | icon-position ↻ | `IconPosition` | `"before"` |
| `title` | title | `string` | `""` |
| `ariaLabel` | aria-label ↻ | `string \| null` | `null` |
| `ariaPressed` | aria-pressed ↻ | `string \| null` | `null` |
| `ariaExpanded` | aria-expanded ↻ | `string \| null` | `null` |

**Slots:** default (the button label), `icon` (an icon, placed per `icon-position`)

**Parts:** `base` (the native button), `label`, `icon`

**Methods:** `focus(options: FocusOptions)` (Move focus to the underlying native button.), `blur()` (Remove focus from the underlying native button.)

**CSS properties:** `--dj-button-font-size-small` (default `var(--dj-font-size-small)`; Font size of a small button.), `--dj-button-font-size-medium` (default `var(--dj-font-size-medium)`; Font size of a medium button.), `--dj-button-font-size-large` (default `1.125rem`; Font size of a large button.)


### `<dj-action-button>` · `@dojo-ng/action-button`

*Extends `DjButton`; inherits its properties and behavior.*

A button that inherits the surrounding theme rather than imposing its own. Mirrors the Dojo `action-button`, which renders `Button` with `variant="inherit"`. Because --dj-* tokens inherit through the shadow boundary, subclassing DjButton with no token overrides already yields inherited theming.


### `<dj-floating-action-button>` · `@dojo-ng/floating-action-button`

*Extends `DjButton`; inherits its properties and behavior.*

A circular (or extended/pill) action button, optionally fixed to a screen position. Subclasses `<dj-button>`; default-slot label, `icon` slot.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `size` | size ↻ | `FabSize` | `"normal"` |
| `position` | position ↻ | `FabPosition` | — |

**CSS properties:** `--dj-fab-z-index` (default `800`; Stacking order of the floating action button.)


### `<dj-copy-button>` · `@dojo-ng/copy-button`

An icon-only button that copies text to the clipboard and shows whether it worked.

It is built on `<dj-button>`, so focus, keyboard use, and button semantics work as usual.

#### What it copies

- The literal `value`, or, with `from`, the element with that id in the same root: its `value` for a form control, otherwise its `textContent`.
- When both `value` and `from` are set, `value` wins.

#### Feedback

- After a click, the icon changes to a check mark (copied) or an error mark for `feedback-duration` milliseconds, then changes back.
- The accessible name changes with it (Copy, Copied, Copy failed), so screen reader users hear the result.
- `dj-copy` fires with `{ value }` on success, and `dj-error` on failure.

#### Requirements

- Copying uses `navigator.clipboard.writeText`, which needs a secure context (https or localhost). There is no older fallback, so on plain http nothing is copied and the button shows its error state.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `value` | value | `string` | `""` |
| `from` | from | `string` | — |
| `feedbackDuration` | feedback-duration | `number` | `2000` |

**Parts:** `button` (the composed `<dj-button>`)

**Events:** `dj-copy` (detail `{ value }`), `dj-error`

**Methods:** `focus(options: FocusOptions)`


### `<dj-label>` · `@dojo-ng/label`

A form label. Content goes in the default slot.

Note: native `for`/`id` association does not cross shadow boundaries, so associate by wrapping the control in the label's light DOM, or rely on the consuming field component to wire ARIA. `for-id` is still reflected for same-root cases.

Deviates from the Dojo widget in one name: the visually-hidden flag is `visually-hidden` (not `hidden`) to avoid clobbering the native `hidden` attribute.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `disabled` | disabled ↻ | `boolean` | `false` |
| `focused` | focused ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `readonly` | readonly ↻ | `boolean` | `false` |
| `secondary` | secondary ↻ | `boolean` | `false` |
| `active` | active ↻ | `boolean` | `false` |
| `visuallyHidden` | visually-hidden ↻ | `boolean` | `false` |
| `valid` | valid | `boolean` | — |
| `forId` | for-id | `string` | — |

**Slots:** default

**Parts:** `base`


### `<dj-helper-text>` · `@dojo-ng/helper-text`

Supporting text shown under a form control. Provide text via the `text` attribute, or slot richer content. `valid` (tri-state) tints the text. The text is exposed to assistive tech; the form controls point their native control's `aria-describedby` at it, so it is read as the control's description.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `text` | text | `string` | — |
| `valid` | valid | `boolean` | — |

**Slots:** default

**Parts:** `base`, `text`


### `<dj-text-input>` · `@dojo-ng/text-input`

| Property | Attribute | Type | Default |
|---|---|---|---|
| `value` | value | `string` | `""` |
| `type` | type | `TextInputType` | `"text"` |
| `name` | name ↻ | `string` | — |
| `placeholder` | placeholder | `string` | — |
| `label` | label | `string` | — |
| `helperText` | helper-text | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `readonly` | readonly ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `labelHidden` | label-hidden | `boolean` | `false` |
| `autocomplete` | autocomplete | `string` | — |
| `pattern` | pattern | `string` | — |
| `min` | min | `string` | — |
| `max` | max | `string` | — |
| `step` | step | `string` | — |
| `minlength` | minlength | `number` | — |
| `maxlength` | maxlength | `number` | — |
| `combobox` | — | `TextInputCombobox` | — |

**Slots:** `leading`, `trailing`

**Parts:** `label`, `control`, `input`, `helper-text`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`, `setCustomValidity(message: string)` (Like a native input's: a non-empty message makes the field invalid until it is cleared with "".), `focus(options: FocusOptions)`, `blur()`


### `<dj-email-input>` · `@dojo-ng/email-input`

*Extends `DjTextInput`; inherits its properties and behavior.*

A text input defaulting to `type="email"` (native email validation).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `type` | type | `TextInputType` | `"email"` |


### `<dj-number-input>` · `@dojo-ng/number-input`

*Extends `DjTextInput`; inherits its properties and behavior.*

A text input defaulting to `type="number"`; exposes `valueAsNumber`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `type` | type | `TextInputType` | `"number"` |


### `<dj-password-input>` · `@dojo-ng/password-input`

*Extends `DjConstrainedInput`; inherits its properties and behavior.*

A password field with a show/hide toggle in the trailing slot. Inherits `<dj-constrained-input>`, so it also accepts a custom `validator`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `type` | type | `TextInputType` | `"password"` |


### `<dj-constrained-input>` · `@dojo-ng/constrained-input`

*Extends `DjTextInput`; inherits its properties and behavior.*

A text input with a custom `validator` function: `(value) => string | undefined` returning an error message (or undefined when valid). Applied through native constraint validation, so it participates in form validity. (Dojo's rule-DSL ValidationRules is deferred; supply a function for now.)

| Property | Attribute | Type | Default |
|---|---|---|---|
| `validator` | — | `(value: string) => string \| undefined` | — |


### `<dj-text-area>` · `@dojo-ng/text-area`

A form-associated multi-line text field, composing `<dj-label>` and `<dj-helper-text>`. Same form/validity model as `<dj-text-input>`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `value` | value | `string` | `""` |
| `name` | name ↻ | `string` | — |
| `placeholder` | placeholder | `string` | — |
| `label` | label | `string` | — |
| `helperText` | helper-text | `string` | — |
| `rows` | rows | `number` | `3` |
| `cols` | cols | `number` | — |
| `wrap` | wrap | `"hard" \| "soft" \| "off"` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `readonly` | readonly ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `labelHidden` | label-hidden | `boolean` | `false` |
| `minlength` | minlength | `number` | — |
| `maxlength` | maxlength | `number` | — |

**Parts:** `label`, `control`, `input`, `helper-text`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`, `setCustomValidity(message: string)`, `focus(options: FocusOptions)`, `blur()`


### `<dj-native-select>` · `@dojo-ng/native-select`

A form-associated wrapper over a native `<select>`, driven by an `options` array, composing `<dj-label>`, `<dj-helper-text>`, and a `<dj-icon>` chevron. A blank option is prepended while nothing is selected. Parts: `label`, `control`, `select`, `helper-text`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `value` | value | `string` | `""` |
| `name` | name ↻ | `string` | — |
| `options` | options | `MenuOption[]` | `[]` |
| `label` | label | `string` | — |
| `helperText` | helper-text | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `labelHidden` | label-hidden | `boolean` | `false` |
| `placeholder` | placeholder | `string` | — |
| `size` | size | `number` | — |

**Parts:** `label`, `control`, `select`, `helper-text`, `arrow`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`, `focus(options: FocusOptions)`


### `<dj-select>` · `@dojo-ng/select`

A form-associated select: a trigger shows the selection, and opening it shows a `<dj-list>` of `options` in a `<dj-popup>`. ARIA combobox and listbox.

#### Single selection

- Click, ArrowDown, Enter, or Space on the trigger opens the list, with the selected option active and in view.
- Choosing, Escape, and a click outside close it and return focus to the trigger; tabbing away closes it and leaves focus where it went.

#### Multiple selection: `multiple`

- `value` is a string array. Choosing toggles an option and the list stays open.
- Selected values show as chips in the trigger, each with a remove button. Backspace on the trigger removes the last one. Chips that do not fit collapse to "+N", and the trigger's accessible name lists every selected label.
- `select-all` adds a "Select all" row at the top.
- `required` means at least one value.
- The form value has one entry per value under `name`; `dj-form` gives the array under `name`. In markup, give starting values as JSON: `value='["a","b"]'`.
- For free entry of new tags, use `dj-chip-typeahead` instead.

#### Long lists

- The list is virtual above its threshold (200 options), so thousands of options are fine.

#### Options from a server: `remote`

- With `remote`, the select emits `dj-options-request` (detail `{ query, offset, epoch }`) when it first opens with no options, and again with `offset` set to the number loaded when the user scrolls near the end.
- Answer with `setOptions(options, { epoch, total, append })`, passing back the request's `epoch`. An answer with an older epoch is dropped and `setOptions` returns false. `append` adds a page after the loaded options; `total`, when known, stops paging there.
- `selectedOptions` holds `{ value, label }` for selected values whose option is not loaded, so the trigger can show their labels. The select adds to it as the user chooses.
- While a request is out the list shows a spinner and announces "Loading options".

Changing `required` revalidates at once. Composes label, helper-text, icon, popup, list. Parts: `label`, `trigger`, `chip`, `more`, `helper-text`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `options` | options | `ListOption[]` | `[]` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `helperText` | helper-text | `string` | — |
| `placeholder` | placeholder | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `position` | position ↻ | `PopupPosition` | `"below"` |
| `open` | open ↻ | `boolean` | `false` |
| `multiple` | multiple ↻ | `boolean` | `false` |
| `selectAll` | select-all | `boolean` | `false` |
| `remote` | remote ↻ | `boolean` | `false` |
| `selectedOptions` | selected-options | `ListOption[]` | `[]` |

**Parts:** `label`, `trigger`, `chip`, `more`, `helper-text`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`, `restoreFormState(state: File | string | FormData | null)`, `focus(o: FocusOptions)`, `setOptions(options: ListOption[], init: SetOptionsInit): boolean` (Remote mode: answer a `dj-options-request`. Returns false, and changes nothing, when `epoch` is not the current one.)


### `<dj-typeahead>` · `@dojo-ng/typeahead`

An editable combobox: type to filter `options`, pick from a popup `<dj-list>`. `strict` (default true) requires the value to match an option. Composes text-input, popup, list. Form-associated. Event: `change`.

#### Long lists

- The popup list is virtual above 200 options, and filtering 10,000 options keeps up with typing.
- The popup opens with the selected option in view.

#### Options from a server: `remote`

- With `remote`, the typeahead does not filter `options` itself. Typing emits `dj-options-request` (detail `{ query, offset, epoch }`) after `request-delay` ms (default 200) without a keystroke, and scrolling near the end of the list asks for the next page with `offset` set to the number of options loaded.
- Answer with `setOptions(options, { epoch, total, append })`, passing back the request's `epoch`. An answer with an older epoch is dropped and `setOptions` returns false, so a slow answer to an earlier query never replaces a newer one. You never need to cancel a request.
- `selectedOptions` holds `{ value, label }` for a selected value whose option is not loaded, so the field shows its label. The typeahead adds to it when the user chooses.
- While a request is out the list shows a spinner and announces "Loading options".

| Property | Attribute | Type | Default |
|---|---|---|---|
| `options` | options | `ListOption[]` | `[]` |
| `value` | value | `string` | `""` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `placeholder` | placeholder | `string` | — |
| `helperText` | helper-text | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `strict` | strict | `boolean` | `true` |
| `position` | position ↻ | `PopupPosition` | `"below"` |
| `remote` | remote ↻ | `boolean` | `false` |
| `requestDelay` | request-delay | `number` | `200` |
| `selectedOptions` | selected-options | `ListOption[]` | `[]` |

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `focus(o: FocusOptions)`, `setOptions(options: ListOption[], init: SetOptionsInit): boolean` (Remote mode: answer a `dj-options-request`. Returns false, and changes nothing, when `epoch` is not the current one.)


### `<dj-chip-typeahead>` · `@dojo-ng/chip-typeahead`

A multi-select typeahead: type to filter `options`, pick from a popup list, and each choice becomes a removable chip.

It is form-associated and submits each value under `name`. It is built from `dj-chip`, `dj-list`, `dj-popup`, and `dj-label`.

#### Choosing values

- Typing filters `options`; picking one from the popup adds it as a chip.
- Backspace in an empty input removes the last chip.
- The `change` event fires with the selected values.

#### Free-text tags: `allow-new`

- By default only the configured `options` can be chosen.
- With `allow-new`, Enter on text that matches no option creates a chip from that text, trimmed. If an option in the popup is highlighted, Enter picks that option instead.
- New values follow `duplicates`, clear the input, and join the form value like picked ones.
- Only Enter adds a value. Comma does not, because a comma is a normal character in many languages.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `options` | options | `ListOption[]` | `[]` |
| `value` | value | `string[]` | `[]` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `placeholder` | placeholder | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `duplicates` | duplicates | `boolean` | `false` |
| `allowNew` | allow-new ↻ | `boolean` | `false` |
| `position` | position ↻ | `PopupPosition` | `"below"` |

**Parts:** `label`, `box`

**Events:** `change` (detail: selected values)

**Methods:** `checkValidity(): boolean`, `focus(o: FocusOptions)`, `restoreFormState(state: File | string | FormData | null)`


### `<dj-search-box>` · `@dojo-ng/search-box`

A search field for free text plus typed `key:value` filters.

Configure the filters with `keys`. Typing a configured key and a colon, such as `status:`, starts a filter.

#### Filters

- A key with `options` opens a suggestion popup. Pick an option to commit the filter.
- A key without `options` takes a typed value. Enter or a space commits it. Put the value in quotes (`"in progress"`) to include spaces.
- A committed filter becomes a chip before the input. Each chip has a close button.
- A `word:` that is not a configured key stays plain text, with no popup, no chip, and no error.
- Backspace with the caret at the start of the input removes the last chip.

#### Reading and setting the query

- `query` is read-only: `{ text, tokens }`.
- `dj-query-change` fires when a filter or the committed text changes.
- `dj-search` fires on Enter when no filter is being typed.
- `setQuery()` sets the query from code. It does not emit an event.
- The search box is not form-associated. Your app runs the search.

#### The same grammar on a server

- The tokenizer is the exported `parseQuery`, and `formatQuery` turns a query back into text. A backend can import both and parse the same syntax.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `keys` | keys | `SearchKey[]` | `[]` |
| `label` | label | `string` | — |
| `placeholder` | placeholder | `string` | — |
| `position` | position ↻ | `PopupPosition` | `"below"` |
| `disabled` | disabled ↻ | `boolean` | `false` |

**Parts:** `box`, `input`, `chip`, `clear`, `label`

**Events:** `dj-query-change` (`{ query }`), `dj-search` (`{ query }`)

**Methods:** `setQuery(q: SearchQuery)` (Set the query programmatically, rendering its chips and text. Does not emit.), `clear()` (Clear all text and filters, emitting `dj-query-change`.), `focus(options: FocusOptions)`

**CSS properties:** `--dj-focus-ring` (Focus ring for the clear button (inherited token).)


### `<dj-checkbox>` · `@dojo-ng/checkbox`

A form-associated checkbox composing `<dj-label>`. Submits `value` (default "on") when checked, nothing when not. Mirrors required-validity to the host.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `checked` | checked ↻ | `boolean` | `false` |
| `value` | value | `string` | `"on"` |
| `name` | name ↻ | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `readonly` | readonly ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `labelHidden` | label-hidden | `boolean` | `false` |

**Slots:** default

**Parts:** `control` (the box), `label`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`, `focus(options: FocusOptions)`, `restoreFormState(state: File | string | FormData | null)`


### `<dj-checkbox-group>` · `@dojo-ng/checkbox-group`

Multi-select group from `options`; submits each checked value under `name`. With `required`, at least one option must be checked.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `options` | options | `CheckboxOption[]` | `[]` |
| `value` | value | `string[]` | `[]` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `orientation` | orientation | `"vertical"\|"horizontal"` | `"vertical"` |
| `disabled` | disabled | `boolean` | `false` |
| `required` | required | `boolean` | `false` |

**Events:** `change`

**Methods:** `reportValidity()`, `checkValidity()`, `restoreFormState(state: File | string | FormData | null)`


### `<dj-radio>` · `@dojo-ng/radio`

A form-associated radio composing `<dj-label>`. Radios sharing a `name` within the same form (or document) are mutually exclusive: checking one unchecks the others. Submits `value` when checked. Parts: `control`, `label`. Event: `change`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `checked` | checked ↻ | `boolean` | `false` |
| `value` | value | `string` | `""` |
| `name` | name ↻ | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `labelHidden` | label-hidden | `boolean` | `false` |
| `tabbable` | tabbable | `boolean` | `true` |

**Slots:** default

**Parts:** `control`, `label`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`, `focus(options: FocusOptions)`, `restoreFormState(state: File | string | FormData | null)`


### `<dj-radio-group>` · `@dojo-ng/radio-group`

Coordinates a set of `<dj-radio>` into a single-choice control. Provide choices either with the `options` array (rendered for you) or by slotting `<dj-radio>` children. The group owns selection (exclusivity), roving-arrow keyboard navigation, and form participation: it is the one form-associated element, submitting the selected `value` under `name`. Child radios should not carry their own `name`.

This is local parent-child coordination, so it uses DOM, properties, and events — no external store needed.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `name` | name ↻ | `string` | — |
| `value` | value | `string` | `""` |
| `options` | options | `RadioOption[]` | — |
| `label` | label | `string` | — |
| `orientation` | orientation ↻ | `"vertical" \| "horizontal"` | `"vertical"` |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |

**Slots:** default

**Parts:** `group`, `label`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`


### `<dj-switch>` · `@dojo-ng/switch`

A form-associated on/off toggle (role="switch") composing `<dj-label>`. Modeled like a checkbox; the checked flag is `checked` (the Dojo widget called it `value` — renamed here for consistency with checkbox/radio). Parts: `control`, `label`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `checked` | checked ↻ | `boolean` | `false` |
| `value` | value | `string` | `"on"` |
| `name` | name ↻ | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `readonly` | readonly ↻ | `boolean` | `false` |
| `labelHidden` | label-hidden | `boolean` | `false` |

**Slots:** default

**Parts:** `control`, `label`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`, `focus(options: FocusOptions)`, `restoreFormState(state: File | string | FormData | null)`


### `<dj-slider>` · `@dojo-ng/slider`

A form-associated single-value range input with a themed track/fill/thumb and optional output, composing `<dj-label>`. Parts: `label`, `track`, `fill`, `input`, `output`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `min` | min | `number` | `0` |
| `max` | max | `number` | `100` |
| `step` | step | `number` | `1` |
| `value` | value | `number` | `0` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `showOutput` | show-output | `boolean` | `true` |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `readonly` | readonly ↻ | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `labelHidden` | label-hidden | `boolean` | `false` |

**Parts:** `label`, `track`, `fill`, `input`, `output`

**Events:** `change`

**Methods:** `checkValidity(): boolean`, `focus(o: FocusOptions)`, `restoreFormState(state: File | string | FormData | null)`


### `<dj-range-slider>` · `@dojo-ng/range-slider`

A form-associated dual-thumb range. Two overlaid native ranges keep `valueMin <= valueMax`. Submits two form entries (`<name>_min`, `<name>_max`). `value` getter returns `{ min, max }`. Composes `<dj-label>`. Event: `change` (detail `{min,max}`).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `min` | min | `number` | `0` |
| `max` | max | `number` | `100` |
| `step` | step | `number` | `1` |
| `valueMin` | value-min | `number` | `0` |
| `valueMax` | value-max | `number` | `100` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `showOutput` | show-output | `boolean` | `false` |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `labelHidden` | label-hidden | `boolean` | `false` |

**Parts:** `label`, `track`, `fill`, `output`

**Events:** `change` (detail `{min,max}`)

**Methods:** `checkValidity(): boolean`, `restoreFormState(state: File | string | FormData | null)`


### `<dj-rate>` · `@dojo-ng/rate`

Star rating (0..max). Form-associated. (Half-step `allowHalf` accepted; full-star core.)

| Property | Attribute | Type | Default |
|---|---|---|---|
| `max` | max | `number` | `5` |
| `value` | value | `number` | `0` |
| `allowHalf` | allow-half | `boolean` | `false` |
| `readonly` | readonly | `boolean` | `false` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |

**Events:** `change`

**Methods:** `checkValidity()`, `restoreFormState(state: File | string | FormData | null)`

**CSS properties:** `--dj-rate-size` (default `1.5rem`; Size of one star.)


### `<dj-date-input>` · `@dojo-ng/date-input`

An ISO (yyyy-mm-dd) date field: type it, or pick from a popup `<dj-calendar>` opened by the trailing button. Form-associated. Composes text-input, calendar, popup, icon.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `value` | value | `string` | `""` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `min` | min | `string` | — |
| `max` | max | `string` | — |
| `disabled` | disabled | `boolean` | `false` |
| `required` | required | `boolean` | `false` |

**Events:** `change`

**Methods:** `checkValidity()`


### `<dj-time-picker>` · `@dojo-ng/time-picker`

A `HH:MM` time field with a popup list of options generated from `min`/`max`/`step` (seconds). `format` 24|12 controls option labels. Form-associated.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `value` | value | `string` | `""` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `min` | min | `string` | `"00:00"` |
| `max` | max | `string` | `"23:59"` |
| `step` | step | `number` | `1800` |
| `format` | format | `"24"\|"12"` | `"24"` |
| `disabled` | disabled | `boolean` | `false` |
| `required` | required | `boolean` | `false` |

**Events:** `change`

**Methods:** `checkValidity()`


### `<dj-color-picker>` · `@dojo-ng/color-picker`

An inline color picker.

It has a saturation and brightness area, a hue slider, an optional opacity slider (`alpha`), a text field, and optional `swatches`.

#### Value and format

- `value` is a color string in the `format` you choose: `hex`, `rgb`, or `hsl`.
- The internal model is HSV plus alpha. After you change `format`, reading `value` returns the new representation.
- Alpha appears in the output only when the color is translucent or `alpha` is on.
- Named CSS colors, such as `rebeccapurple`, are not parsed.
- `dj-change` (`{ value }`) fires on every change the user makes, including during a drag. There is no separate input event.

#### Forms

- The picker is form-associated. It submits the formatted color string under `name`.

#### Swatches

- `swatches` is an array of color strings or `{ value, label }` objects.

#### Dropdowns

- There is no built-in trigger button or popup. Put the picker in a `dj-popup` to make a dropdown.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `format` | format | `ColorFormat` | `"hex"` |
| `alpha` | alpha ↻ | `boolean` | `false` |
| `swatches` | — | `Swatch[]` | `[]` |
| `label` | label | `string` | — |
| `name` | name ↻ | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `get` | get | `string` | — |

**Parts:** `area`, `thumb`, `hue`, `alpha`, `input`, `swatches`, `swatch`, `picker`, `label`

**Events:** `dj-change` (`{ value }`)

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`

**CSS properties:** `--dj-color-picker-width` (default `240px`; Overall width of the inline panel.)


### `<dj-file-input>` · `@dojo-ng/file-input`

A form-associated file selector with a button that opens the system file picker and a focusable drop zone.

By default the control selects files and lists their sizes. Set the JavaScript property `uploadController` to an `UploadController` from `@dojo-ng/upload` to upload accepted files. Each row shows progress and offers cancel or retry. Replacing the controller cancels its outstanding requests and starts the selection again with the new controller.

#### Adding files

Files can arrive in four ways, and all of them go through the same checks:

- The file picker.
- A drop on the drop zone.
- A paste, such as a screenshot, while the drop zone has focus.
- The `addFiles(files)` method, for files your app captured somewhere else, such as a paste in a message body or a drop on a whole pane.

#### Checks

- `accept` filters the picker and drops, by extension, exact MIME type, or `type/*`.
- Without `multiple`, a new file replaces the current one.
- `max-size` (bytes, per file) rejects a larger file and sets a `fileTooLarge` validity error, cleared on the next change.
- `required` with no files reports `valueMissing`.

#### Value

- The form value is one `File`, or, with `multiple`, a `FormData` with one entry per file under `name`.
- `files` (read-only) is the current selection, and `clear()` empties it.
- `dj-change` fires with `{ files }` when files are added or removed.

- Queued and active uploads block validation. With `value-from="response"` each file must have a successful response with a nonempty string or finite numeric ID, directly or under `id`. Failed or cancelled files must be retried or removed. Without this attribute, files remain the form values even after failure or cancellation.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `accept` | accept | `string` | — |
| `multiple` | multiple | `boolean` | `false` |
| `required` | required ↻ | `boolean` | `false` |
| `maxSize` | max-size | `number` | — |
| `label` | label | `string` | — |
| `name` | name ↻ | `string` | — |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `valueFrom` | value-from | `"file" \| "response"` | `"file"` |
| `uploadController` | — | `UploadController` | — |

**Parts:** `button`, `dropzone`, `list`, `item`, `remove`, `progress`, `status`, `cancel`, `retry`, `queued`, `uploading`, `done`, `failed`, `cancelled`, `label`

**Events:** `dj-change` (`{ files }`)

**Methods:** `checkValidity(): boolean`, `reportValidity(): boolean`, `focus(options: FocusOptions)`, `clear()` (Remove all selected files (no `dj-change`).), `addFiles(incoming: File[] | FileList)` (Add files from any source, applying `accept` + `multiple` + `max-size`; appends, or replaces when not `multiple`. Emits `dj-change`. This is the single intake path — the picker, drop, and paste all route through it, and the app can call it to forward files captured elsewhere (e.g. a paste into the compose body or a drop on the whole pane).)


### `<dj-form>` · `@dojo-ng/form`

A layout wrapper that gathers values from its named child controls and emits `dj-submit` with a `{ name: value }` object. `column` stacks fields.

#### Submitting

- `submit()` checks every named control first. When one is invalid, the browser shows its message on the first invalid control, `dj-submit` is not emitted, and `submit()` returns false. Set `novalidate` to skip the check.
- The fields are the named form controls inside it: `dj-*` form controls and native inputs, selects, and text areas. Other named elements, such as buttons or a title pane, are not fields.
- Values follow the rules of a native form: a checkbox or switch counts only when it is checked, disabled controls are left out, and a name used by several checked controls gives an array.
- Enter in a field submits, except in a text area or other multi-line editor, where Enter adds a new line.

#### A native form instead

- The controls are form-associated, so they also work in a native `<form>`, which adds posting to a URL, `FormData`, and reset buttons. A native form can sit inside `dj-form` for its layout.

#### Resetting

- `reset()` returns each field to its default, as a native form's reset does: the `value` attribute for most controls, the `checked` attribute for a checkbox, radio, or switch. It also clears the `user-valid`/`user-invalid` states.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `column` | column | `boolean` | `false` |
| `noValidate` | novalidate | `boolean` | `false` |

**Slots:** default

**Events:** `dj-submit` (`{ data }`), `dj-reset`

**Methods:** `submit(): boolean` (Check the named controls, then emit `dj-submit`. Returns false when a control is invalid.), `reset()`


## Overlays


### `<dj-popup>` · `@dojo-ng/popup`

Positions slotted content as an overlay, flipping to the opposite side when there isn't room in the preferred position. Anchor it by setting the `anchor` property to an element, or supply viewport coordinates via the `x-*`/`y-*` attributes.

While open it locks body scroll and closes on Escape or underlay click, emitting a `dj-close` event on the popup itself. The event does not bubble, so a popup closing inside a select or a dialog is never heard by listeners on the outer element. Escape closes only the overlay opened last (see `pushOverlay` in `@dojo-ng/dojo-element`). Content goes in the default slot.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open ↻ | `boolean` | `false` |
| `position` | position ↻ | `PopupPosition` | `"below"` |
| `underlayVisible` | underlay-visible ↻ | `boolean` | `false` |
| `scrollLock` | scroll-lock | `boolean` | `true` |
| `yTop` | y-top | `number` | `0` |
| `yBottom` | y-bottom | `number` | `0` |
| `xLeft` | x-left | `number` | `0` |
| `xRight` | x-right | `number` | `0` |

**Slots:** default

**Parts:** `underlay`, `wrapper`, `layer`

**Events:** `dj-close`

**Methods:** `close()` (Close the popup and emit `dj-close`.)

**CSS properties:** `--dj-popup-z-index` (default `901`; Stacking order of the popup.), `--dj-popup-underlay-z-index` (default `900`; Stacking order of the popup underlay.)


### `<dj-trigger-popup>` · `@dojo-ng/trigger-popup`

Clicking the trigger (default slot) opens a `<dj-popup>` anchored to it, holding the `content` slot. `match-width` sizes the popup to the trigger; set `match-width="false"` to size it to its content. Emits `dj-open` when it opens and `dj-close` (on this element; it does not bubble) when it closes.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open ↻ | `boolean` | `false` |
| `position` | position ↻ | `PopupPosition` | `"below"` |
| `matchWidth` | match-width | `boolean` | `true` |
| `underlayVisible` | underlay-visible | `boolean` | `false` |

**Slots:** default, `content`

**Events:** `dj-open`, `dj-close`


### `<dj-context-popup>` · `@dojo-ng/context-popup`

Right-click (contextmenu) on the trigger (default slot) opens a `<dj-popup>` at the cursor, holding the `content` slot. Emits `dj-open` when it opens and `dj-close` (on this element; it does not bubble) when it closes.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open ↻ | `boolean` | `false` |

**Slots:** default, `content`

**Events:** `dj-open`, `dj-close`


### `<dj-dropdown>` · `@dojo-ng/dropdown`

A menu button: a trigger that opens a menu or panel anchored to it, built on `<dj-popup>` and `<dj-list>`.

Put the trigger, usually a `<dj-button>`, in the `trigger` slot, and the menu, usually one `<dj-list>`, in the default slot.

#### Opening and closing

- A click on the trigger opens or closes it. ArrowDown, Enter, and Space open it.
- When the content is a `<dj-list>`, opening switches on its `menu` mode, focuses it, and activates the first item.
- Choosing an item closes the menu. The list's `change` event still reaches your code unchanged.
- Escape closes it. Focus returns to the trigger every time it closes.

#### Other content

- Content that is not a `<dj-list>` works as a plain anchored panel. The dropdown then only opens, closes, handles Escape, and returns focus. Inputs in the panel can change without closing it; only a choice from the menu list closes it.
- For an anchored panel with no menu behavior, use `dj-trigger-popup`. For a right-click menu, use `dj-context-menu`.

#### Accessibility

- It follows the APG menu button pattern, and sets `aria-haspopup` and `aria-expanded` on your trigger for you.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open ↻ | `boolean` | `false` |
| `position` | position ↻ | `PopupPosition` | `"below"` |
| `matchWidth` | match-width | `boolean` | `false` |

**Slots:** `trigger` (the button), default (the menu list or panel)

**Parts:** `panel` (the content wrapper inside the popup)

**Events:** `dj-open`, `dj-close` (once per close, on the dropdown itself; it does not bubble)


### `<dj-popup-confirmation>` · `@dojo-ng/popup-confirmation`

Clicking the trigger (default slot) opens a small confirm popup with the `content` slot and Confirm/Cancel buttons. Emits `dj-confirm` / `dj-cancel`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open | `boolean` | `false` |
| `confirmLabel` | confirm-label | `string` | — |
| `cancelLabel` | cancel-label | `string` | — |

**Slots:** default, `content`

**Events:** `dj-confirm`, `dj-cancel`


### `<dj-context-menu>` · `@dojo-ng/context-menu`

Right-click the trigger (default slot) to open a menu of `options`; emits `dj-select` with the value.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `options` | options | `ListOption[]` | `[]` |

**Slots:** default

**Events:** `dj-select`


### `<dj-dialog>` · `@dojo-ng/dialog`

A modal dialog. Slots: `title`, default (content), `actions`. Locks body scroll while open, closes on Escape and the close button, and on underlay click unless `modal`. `role="alertdialog"` is always modal. Restores focus to the previously focused element on close. Emits `dj-close` on the dialog itself; it does not bubble, so a listener on an outer element never hears an inner overlay close.

Escape closes only the overlay opened last: a select's list open inside the dialog closes first, and the dialog stays open until the next Escape. The dialog always traps focus and is announced as modal (`aria-modal="true"`); `modal` only stops an underlay click from closing it.

Accessible name: the `title` slot names the dialog. With no title, put `aria-label` on `<dj-dialog>` and it is passed to the inner dialog element.

`role` picks `dialog` or `alertdialog` for the inner dialog element. A `role` attribute written on `<dj-dialog>` is read into the property and then removed from the host, so assistive tech sees one dialog, not two nested ones.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open ↻ | `boolean` | `false` |
| `closeable` | closeable | `boolean` | `true` |
| `modal` | modal | `boolean` | `false` |
| `underlay` | underlay | `boolean` | `true` |
| `role` | role | `"dialog" \| "alertdialog"` | `"dialog"` |
| `ariaLabel` | aria-label | `string \| null` | `null` |
| `closeText` | close-text | `string` | — |

**Slots:** `title`, default (content), `actions`

**Parts:** `underlay`, `dialog`, `title`, `close`, `content`, `actions`

**Events:** `dj-close`

**Methods:** `close()`

**CSS properties:** `--dj-dialog-z-index` (default `941`; Stacking order of the dialog.), `--dj-dialog-underlay-z-index` (default `940`; Stacking order of the dialog underlay (scrim).)


### `<dj-slide-pane>` · `@dojo-ng/slide-pane`

A panel that slides in from an edge. Slots: `title`, default (content). Closes on Escape, the close button, and underlay click. Locks body scroll while open, traps focus, and returns focus to where it was on close. Escape closes only the overlay opened last, so a popup open inside the pane closes first. Emits `dj-close` on the pane itself; it does not bubble. Width/height comes from `width` (px). Parts: `underlay`, `pane`, `title`, `close`, `content`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open ↻ | `boolean` | `false` |
| `align` | align ↻ | `SlidePaneAlign` | `"left"` |
| `width` | width | `number` | `320` |
| `underlay` | underlay | `boolean` | `true` |
| `closeText` | close-text | `string` | — |

**Slots:** `title`, default (content)

**Parts:** `underlay`, `pane`, `title`, `close`, `content`

**Events:** `dj-close`

**Methods:** `close()`

**CSS properties:** `--dj-slide-pane-size` (default `320px`; Width (left/right) or height (top/bottom) of the pane.), `--dj-slide-pane-z-index` (default `931`; Stacking order of the pane.), `--dj-slide-pane-underlay-z-index` (default `930`; Stacking order of the pane underlay (scrim).)


### `<dj-tooltip>` · `@dojo-ng/tooltip`

Shows tip content next to its trigger on hover/focus. The trigger goes in the default slot, the tip in the `content` slot. Set `open` to force it shown. Escape hides a tip that hover or focus showed, without moving the pointer or focus; entering or focusing the trigger again shows it again. When a tooltip is open over a dialog, Escape hides the tip first and leaves the dialog open.

The tip describes its trigger: the slotted trigger element gets `aria-describedby` pointing at the slotted tip (an `id` is generated for the tip when it has none). Put the tooltip around an element that carries the role, such as a native `<button>`; a custom element whose focusable part sits in its own shadow root cannot receive the reference.

The tip renders in the browser top layer where the Popover API exists, so an `overflow: hidden` or transformed ancestor cannot clip it. It sits on the `orientation` side and flips to the opposite side when there is no room there, then stays inside the viewport.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open | `boolean` | `false` |
| `orientation` | orientation ↻ | `TooltipOrientation` | `"top"` |

**Slots:** default, `content`

**Parts:** `content`

**CSS properties:** `--dj-tooltip-z-index` (default `950`; Stacking order of the tooltip.)


### `<dj-snackbar>` · `@dojo-ng/snackbar`

A toast. `open` shows it; `type` success/warning/error tints; slots: default (message), `actions`.

For a queue of toasts raised from code, use `<dj-toaster>` and `toast()` from `@dojo-ng/toast`, which render each toast as a `dj-snackbar`.

Announcements: the snackbar keeps two empty live regions in the accessibility tree at all times, hidden or not, and copies the message text into one when it opens. `type="error"` uses the assertive region (`role="alert"`); every other type uses the polite one (`role="status"`). Changing the message while open announces the new text. The visible message is hidden from assistive tech so it is not read twice; the `actions` slot stays reachable.

`quiet` turns the snackbar's own announcing off: no live regions are rendered and the message stays readable by assistive tech. A container that announces for several snackbars sets it (`dj-toaster` does), because several snackbars writing into their own regions are announced out of order.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open | `boolean` | `false` |
| `type` | type | `"success"\|"warning"\|"error"` | — |
| `quiet` | quiet | `boolean` | `false` |
| `leading` | leading | `boolean` | `false` |
| `stacked` | stacked | `boolean` | `false` |

**Slots:** default, `actions`

**CSS properties:** `--dj-snackbar-z-index` (default `960`; Stacking order of the snackbar.)


### `<dj-toaster>` · `@dojo-ng/toast`

The region that shows toasts raised with `toast()`.

Most apps never write this element: the first `toast()` call adds one to `document.body`. Write it yourself to choose `placement`, `max-visible`, or `shortcut`. Use one per page.

#### Queue and timing

- Toasts are shown in arrival order, at most `max-visible` at a time; the rest wait and come in as shown ones close. The newest shown toast sits nearest the screen edge.
- A toast closes after 5 seconds; `error` and `loading` stay until closed. A toast with an action stays at least 8 seconds. Timers pause while the pointer is over the toaster, while focus is in it, and while the page is hidden.

#### Announcements

- The toaster keeps one polite and one assertive live region for every toast on the page. `error` toasts are announced assertively, all others politely, in the order they appear. Each toast renders as a `quiet` `dj-snackbar`, so the snackbars do not announce themselves.

#### Keyboard

- `shortcut` (default Alt+T) moves focus to the newest toast's first button, so a keyboard user can reach an Undo. The shortcut is part of the region's label. It is registered with `@dojo-ng/commands` as `dj-toaster.focus`, so it shows in the command palette's shortcut help, and does nothing while no toast is showing.
- Escape closes the focused toast and returns focus to where it was before.

#### Not built

- Swipe to dismiss, rich content, and browser (Notification API) notifications.

Need one of these? Make a request on [Discord](https://discord.gg/nReZF9QrjS) or add an issue (work item) on [Heptapod](https://foss.heptapod.net/dojo-ng/components/-/issues).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `placement` | placement ↻ | `ToasterPlacement` | `"bottom-center"` |
| `maxVisible` | max-visible | `number` | `3` |
| `shortcut` | shortcut | `string` | `"Alt+T"` |
| `label` | label | `string` | — |

**Events:** `dj-toast-close` (a toast started closing; `detail` is `{ id, reason }`, reason being `timeout`, `action`, `close`, `escape`, or `api`)

**Methods:** `show(message: string, options: ToastOptions): ToastHandle` (Add a toast, or update the one whose `id` matches.), `updateToast(id: string, options: ToastUpdate)` (Change a toast in place. Its timer starts over. Does nothing if the toast is gone.), `dismiss(id: string, reason: ToastCloseReason)` (Close one toast, or every toast when `id` is omitted.)

**CSS properties:** `--dj-toaster-z-index` (default `970`; Stacking order of the toaster.), `--dj-toaster-offset` (default `1rem`; Distance from the viewport edges.)


### `<dj-command-palette>` · `@dojo-ng/command-palette`

Search and run the actions in a `@dojo-ng/commands` registry.

Put one on the page. It opens with `shortcut` (Mod+K by default; Cmd+K on a Mac, Ctrl+K elsewhere), or with `show()`. Type to narrow the list, use the arrow keys and Enter to run a command, and Escape to close; focus goes back to where it was.

#### What it lists

- The commands that apply now: those whose `when` is not false, and those registered on a scope that holds the focus the palette opened from, plus global ones.
- With nothing typed, recently run commands come first, then the rest under their `group` headings. Recent commands are kept in memory only.
- Every word typed must appear in a command's group, label, or keywords, in any order. A label that starts with the first word ranks first.
- Each command's shortcut is shown at the end of its row.

#### Shortcut help

- Press `?` with nothing typed, or call `showHelp()`, to list every active shortcut by group. The list follows the focus the palette opened from, so a grid's keys show while the grid has focus.

#### Accessibility

- The text input is a combobox that keeps focus. The highlighted command is read from a live region ("Save document, 2 of 7"), because the list's rows are in another shadow root.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open ↻ | `boolean` | `false` |
| `shortcut` | shortcut | `string` | `"Mod+K"` |
| `label` | label | `string` | — |
| `placeholder` | placeholder | `string` | — |
| `registry` | — | `CommandRegistry` | `commands` |

**Parts:** `dialog`, `input`, `list`

**Events:** `dj-close`, `dj-command-run`

**Methods:** `show()` (Open the palette, listing the commands that apply where focus is now.), `hide()`, `toggle()`, `showHelp()` (Open the palette on its list of active shortcuts.)


## Layout


### `<dj-card>` · `@dojo-ng/card`

Content container. Slots: `header`, default (content), `actions` (drawn only when something is slotted into it). Optional `title`/`subtitle`/`media-src`. `clickable` makes the body a button. Parts: `root`, `media`, `body`, `actions`.

#### Navigation

- Set `path` to make the card a link to an app path. The body becomes a real `<a href>`, so Ctrl/Cmd-click, middle-click, and "open in new tab" work, and a screen reader announces a link. Keep buttons and other controls out of the default slot of such a card, because they would sit inside a link; put them in the `actions` slot, which is outside it.
- A plain click is turned into `dj-navigate` (detail `{ path, label }`, `label` being the title), which `@dojo-ng/history` turns into a navigation. A click with a modifier key, or one that is already prevented, is left to the browser. With no history installed, the link navigates normally, as a full page load.
- The `href` is the path with the history `base` added, so it stays correct under a prefix.
- `path` wins over `clickable`: with both set, the body is the link and not a button.
- Set `track` to follow the location: the link gets `aria-current="page"` while the location is this card's `path`. The package is only read when history is installed.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `kind` | kind ↻ | `"elevated" \| "outlined"` | `"elevated"` |
| `square` | square | `boolean` | `false` |
| `title` | title | `string` | `""` |
| `subtitle` | subtitle | `string` | `""` |
| `mediaSrc` | media-src | `string` | — |
| `mediaTitle` | media-title | `string` | — |
| `clickable` | clickable | `boolean` | `false` |
| `path` | path | `string` | — |
| `track` | track | `boolean` | `false` |

**Slots:** `header`, default (content), `actions` (drawn only when something is slotted into it)

**Parts:** `root`, `media`, `body`, `actions`

**Events:** `dj-navigate` (detail `{ path, label }`)


### `<dj-header-card>` · `@dojo-ng/header-card`

A `<dj-card>` with a header row (avatar + title/subtitle). Slots: `avatar`, default (content), `actions`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `title` | title | `string` | `""` |
| `subtitle` | subtitle | `string` | `""` |
| `kind` | kind | `"elevated" \| "outlined"` | `"elevated"` |

**Slots:** `avatar`, default (content), `actions`


### `<dj-stack>` · `@dojo-ng/stack`

Flex layout. direction/align/spacing/padding/stretch/wrap.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `direction` | direction | `"vertical"\|"horizontal"` | `"vertical"` |
| `align` | align | `"start"\|"middle"\|"end"` | — |
| `spacing` | spacing | `"small"\|"medium"\|"large"` | `"medium"` |
| `padding` | padding | `"small"\|"medium"\|"large"` | — |
| `stretch` | stretch | `boolean` | `false` |
| `wrap` | wrap | `boolean` | `false` |

**Slots:** default


### `<dj-split-panel>` · `@dojo-ng/split-panel`

Two resizable panes with a draggable divider between them.

Put the panes in the `start` and `end` slots. `position` is the start pane's share of the space, as a percent from 0 to 100. The host needs a size, because the panes fill it: for a horizontal split, give it a height.

#### Layout

- `orientation="horizontal"` (the default) puts the panes side by side with a vertical divider. `vertical` stacks them with a horizontal divider.
- The panes always divide in the ratio `position` : (100 − `position`).
- Minimum pane sizes come from CSS, not from properties: set `--dj-split-panel-min-start` and `--dj-split-panel-min-end` in any length unit, and dragging stops at that size.
- The order follows the writing direction, so in a right-to-left page the start pane is on the right with no extra work.
- The divider bar is drawn by the component. Put custom grip content in the optional `divider` slot.
- For three panes, nest a second `dj-split-panel` inside a slot of the first.

#### Resizing

- Drag the divider with a mouse, a trackpad, or touch.
- Or focus the divider and use the keyboard, so resizing never requires dragging (WCAG 2.5.7): the arrow keys move it by 1 (Shift: by 10), Home moves it to 0, and End to 100. A horizontal split uses Left and Right in the reading direction; a vertical split uses Up and Down.
- `dj-reposition` fires when the split settles: once when a drag ends, and once per key press.

#### Accessibility

- The divider has `role="separator"`, with `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` tracking `position`.
- Its `aria-orientation` is the divider's own direction, so a horizontal split has a vertical separator.

#### Navigation

- With `@dojo-ng/history` installed with `scroll` on, Back, Forward and reload put both panes back where the user left them, as they do for the page. The panes scroll inside the shadow root, so the panel registers them itself, as `<id>:start` and `<id>:end`.
- That needs an `id` on the host, unique on the page and the same each time the view is rendered, so a panel re-created after Back gets its old offsets. Without an `id`, nothing is registered, and one console warning per page says so.
- Set `no-scroll-restore` to leave a panel's panes alone.
- The package is only read when history is installed; a panel on a page without it is unchanged.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `orientation` | orientation ↻ | `"horizontal" \| "vertical"` | `"horizontal"` |
| `position` | position ↻ | `number` | `50` |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `noScrollRestore` | no-scroll-restore ↻ | `boolean` | `false` |

**Slots:** `start`, `divider`, `end`

**Parts:** `start`, `end`, `divider`

**Events:** `dj-reposition` (detail `{ position }`)

**CSS properties:** `--dj-split-panel-min-start` (default `0`; Minimum size of the start pane (any length).), `--dj-split-panel-min-end` (default `0`; Minimum size of the end pane (any length).), `--dj-split-panel-divider-width` (default `4px`; Thickness of the divider bar.), `--dj-split-panel-divider-color` (default `var(--dj-color-border)`; Divider bar color.)


### `<dj-two-column-layout>` · `@dojo-ng/two-column-layout`

Leading + trailing slots; collapses to one column on narrow containers (container query).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `bias` | bias | `"leading"\|"trailing"` | — |

**Slots:** `leading`, `trailing`

**Parts:** `leading`, `trailing`


### `<dj-three-column-layout>` · `@dojo-ng/three-column-layout`

Leading/center/trailing slots; collapses on narrow containers.

**Slots:** `leading`, `center`, `trailing`

**Parts:** `leading`, `center`, `trailing`


### `<dj-title-pane>` · `@dojo-ng/title-pane`

A collapsible panel with a title bar. Content goes in the default slot. Click the title (when `closeable`) to toggle; emits `dj-toggle` with `{ open }`. Collapsed content is hidden from assistive tech and cannot take focus (`inert` plus `visibility: hidden` once the collapse animation ends). The title button names the content region it controls with `aria-controls`. `closeable="false"` turns toggling off.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `name` | name | `string` | `""` |
| `open` | open ↻ | `boolean` | `false` |
| `closeable` | closeable | `boolean` | `true` |
| `headingLevel` | heading-level | `number` | — |

**Slots:** default

**Parts:** `title`, `button`, `content`

**Events:** `dj-toggle`


### `<dj-accordion>` · `@dojo-ng/accordion`

Coordinates slotted `<dj-title-pane>` children. With `exclusive`, opening one pane closes the others. Listens for each pane's `dj-toggle`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `exclusive` | exclusive | `boolean` | `false` |

**Slots:** default


### `<dj-carousel>` · `@dojo-ng/carousel`

A slotted, swipeable carousel. Each top-level element in the default slot is one item: a card, an image, a tile, or any other content.

Swiping is native scrolling. The item strip is a horizontal scroll container with CSS scroll-snap, so touch and trackpad work with no drag code, and the prev/next buttons give a way to move that needs no dragging (WCAG 2.5.7). Give the carousel a `label` so the region has an accessible name.

#### Layout

- `per-view` shows that many items at once, sized to fit with the gap between them.
- `dots` adds one dot per page. With `per-view` above 1, the last items cannot start a page, so the number of pages is items − `per-view` + 1.
- `nav` (on by default) shows prev/next buttons. They are disabled at the first and last page; the carousel does not loop.

#### Moving between items

- `next()`, `previous()`, and `goTo(index)` scroll smoothly to the item.
- Under `prefers-reduced-motion`, the carousel jumps to the item instead of scrolling.
- `dj-slide-change` fires when the current item changes, from swiping, a button, a key, or a method call.

#### Accessibility

- The carousel follows the APG carousel pattern. The region has `aria-roledescription="carousel"` and the `label` as its name.
- Each item gets `role="group"`, `aria-roledescription="slide"`, and an "{n} of {total}" label. These update when items are added or removed and when the locale changes.
- With the strip focused, ArrowRight and ArrowLeft move forward and back in the reading direction, so they also work in right-to-left pages.

#### Not built

- Looping, autoplay (an accessibility problem), and vertical orientation.

Need one of these? Make a request on [Discord](https://discord.gg/nReZF9QrjS) or add an issue (work item) on [Heptapod](https://foss.heptapod.net/dojo-ng/components/-/issues).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `perView` | per-view | `number` | `1` |
| `nav` | nav | `boolean` | `true` |
| `dots` | dots | `boolean` | `false` |
| `label` | label | `string` | — |

**Slots:** default (each top-level element is one carousel item)

**Parts:** `viewport` (the scroller), `prev`, `next`, `dots`, `dot`

**Events:** `dj-slide-change` (detail `{ index }`)

**Methods:** `next()`, `previous()`, `goTo(index: number)`

**CSS properties:** `--dj-carousel-gap` (default `1rem`; Gap between items (also subtracted from the per-view basis).)


## Navigation


### `<dj-breadcrumb-group>` · `@dojo-ng/breadcrumb-group`

A breadcrumb trail.

Give it `items` for a trail you control. Or set `track` and it follows the app's navigation history, with no list to maintain:

- With a trail on the location (a tracked `dj-tree` or a `dj-navigate` that carried one), there is one crumb per trail entry and the last is the current page.
- Without one, the path is split into segments and each crumb is `resolveTitle(prefix)`, or the decoded segment when that returns nothing.
- `items` is ignored while `track` is on and history is installed. With no history installed, `track` does nothing and `items` is shown as plain links.
- A plain click on a crumb dispatches `dj-navigate` with that crumb's path and the trail up to it, so Back and a tracked tree follow. Ctrl-, Cmd- and middle-click keep the browser's link behavior.

The landmark's name is "Breadcrumb", translated. The separator is a CSS custom property, not text a screen reader reads.

Needs `@dojo-ng/history` installed for `track`; without it nothing throws.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `items` | items | `Crumb[]` | `[]` |
| `track` | track | `boolean` | `false` |
| `resolveTitle` | — | `(path: string) => string \| undefined` | — |

**Parts:** `list`

**Events:** `dj-navigate` (detail `{ path, label, trail }`)

**CSS properties:** `--dj-breadcrumb-separator` (default `"/"`; The text drawn between crumbs, for example `"›"`.)


### `<dj-header>` · `@dojo-ng/header`

App header bar. `sticky` pins it. Slots: `leading`, default (title), `trailing`. A `dj-nav` in `leading` or `trailing` is given a share of the free space (it has no width of its own); set a `width` on it to override.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `sticky` | sticky | `boolean` | `false` |

**Slots:** `leading`, default (title), `trailing`

**CSS properties:** `--dj-header-z-index` (default `700`; Stacking order of the header.)


### `<dj-toolbar>` · `@dojo-ng/toolbar`

A horizontal action bar with `role="toolbar"`.

#### Layout

- The `leading` slot holds a logo or a menu or back button.
- The default slot holds the title or other content.
- The `actions` slot holds the primary action buttons, aligned to the end.
- `sticky` pins the bar to the top.

#### Overflow menu

- Set the `overflow` property to a list of options to put secondary actions in a menu. A `⋮` button opens them in a popup `<dj-list>`.
- Choosing one emits `dj-action` with its value.
- The menu closes when an item is chosen, on Escape, on a click outside, and when focus leaves it.

#### Not built

- Moving slotted actions into the menu automatically when space runs out. For now your app decides which actions are primary and which go in `overflow`.

Need one of these? Make a request on [Discord](https://discord.gg/nReZF9QrjS) or add an issue (work item) on [Heptapod](https://foss.heptapod.net/dojo-ng/components/-/issues).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `label` | label | `string` | — |
| `sticky` | sticky ↻ | `boolean` | `false` |
| `overflow` | — | `ListOption[]` | `[]` |
| `overflowPosition` | overflow-position ↻ | `PopupPosition` | `"below"` |

**Slots:** `leading` (a logo, or a menu or back button.), default (the title or other content.), `actions` (the primary action buttons, aligned to the end.)

**Parts:** `bar`, `leading`, `title`, `actions`, `overflow`

**Events:** `dj-action` (detail: `{ value }`)


### `<dj-pagination>` · `@dojo-ng/pagination`

Page navigation over `total` pages. Emits `dj-page` with the new page. Parts: `nav`, `page`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `total` | total | `number` | `1` |
| `page` | page | `number` | `1` |
| `siblingCount` | sibling-count | `number` | `1` |

**Parts:** `nav`, `page`

**Events:** `dj-page`


### `<dj-tab-container>` · `@dojo-ng/tab-container`

Tabbed interface. `tabs` describes the buttons; the panels are slotted children in the same order (one per tab). The active panel is shown, the rest hidden. ARIA tablist/tab/tabpanel with roving arrow/Home/End keyboard; arrows, Home and End skip disabled tabs. Delete closes a `closeable` tab (the tab advertises it with `aria-keyshortcuts`); its close icon is for the pointer only, so no button sits inside a tab. If `active-index` points at no tab or a disabled one, the first enabled tab keeps the Tab-key stop. Each tab controls its panel (`aria-controls`, where the browser supports element references) and each panel is labelled with its tab's name unless it has its own label. Inactive panels stay hidden even when page CSS sets their `display`. Local coordination of slotted panels — no store needed.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `tabs` | tabs | `TabItem[]` | `[]` |
| `activeIndex` | active-index ↻ | `number` | `0` |
| `alignButtons` | align-buttons ↻ | `"top" \| "bottom" \| "left" \| "right"` | `"top"` |

**Slots:** default

**Parts:** `tablist`, `tab`, `panels`

**Events:** `change` (detail: active index), `dj-tab-close` (detail: index)


### `<dj-wizard>` · `@dojo-ng/wizard`

Step progress indicator. `steps` describes each step; `active-step` derives statuses (before=complete, at=inProgress, after=pending) unless a step sets its own. When `clickable`, clicking a step emits `dj-step` with its index. Part: `step`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `steps` | steps | `Step[]` | `[]` |
| `activeStep` | active-step | `number` | — |
| `direction` | direction ↻ | `"horizontal" \| "vertical"` | `"horizontal"` |
| `clickable` | clickable | `boolean` | `false` |

**Parts:** `step`

**Events:** `dj-step`


### `<dj-speed-dial>` · `@dojo-ng/speed-dial`

A FAB that reveals slotted action buttons (`actions` slot) when open. Toggles on click. `direction` controls where actions expand. Emits `dj-toggle` {open}.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `open` | open | `boolean` | `false` |
| `direction` | direction | `"up"\|"down"\|"left"\|"right"` | `"up"` |

**Slots:** `actions`

**Events:** `dj-toggle`


### `<dj-tree>` · `@dojo-ng/tree`

A hierarchical tree built from `nodes`.

The tree knows nothing about what it shows: a file tree, a mail folder list, and a MIME structure are all just nodes. Each node can carry an `icon` (a name registered with `registerIcon` or `registerIcons` from `@dojo-ng/icon`) and a `count`, shown as a trailing badge such as an unread count.

#### Selection and expansion

- Both are controlled. `value` is the selected node id, and the tree emits `dj-select`.
- `expanded` is the array of open node ids, and the tree emits `dj-expand-change`.
- Clicking a row selects it; clicking the chevron expands or collapses it.
- Set `expand-on-row-click` to make a click on a parent row also expand or collapse it. Use it when some rows exist only to hold others, so a click on them does something visible.

#### Keyboard

The tree follows the APG tree pattern. Only one row is a tab stop: the selected row if it is visible, otherwise the first visible row. The arrow keys move focus without selecting.

- Down and Up move through the visible rows.
- Right expands a closed parent, moves into an open one, and does nothing on a leaf.
- Left collapses an open parent, or moves to the parent row.
- Home and End jump to the first and last visible row.
- Enter or Space selects the focused row.

#### Right-to-left

- Indentation uses `margin-inline-start`, so it flips in a right-to-left page, and the chevron points in the reading direction.

#### Dropping onto rows

- Set `canDrop` to make the tree a target for native HTML5 drag and drop. It is called during a drag with a row id and the drag's `dataTransfer.types` (the only part of a payload the browser shows before the drop), and returns whether that row accepts it. Unset, the tree ignores drags.
- The row under the pointer that accepts the drag is marked: the `row--drop-target` part and a built-in outline. A refused row is not marked and the cursor shows the drop is not allowed.
- Resting on a collapsed parent for `spring-delay` ms (default 800; 0 turns it off) during a drag expands it, through the same path as a chevron click, so `dj-expand-change` fires. It stays open after the drop.
- A drop emits `dj-drop` with `{ id, dataTransfer }`. The tree does not select the row; the consumer reads its payload from `dataTransfer` and applies the change.
- Dragging has no keyboard form. A consumer that offers drop must offer another way to do the same thing (WCAG 2.5.7), such as a Move command with a picker.

#### Tracking navigation

Set `track` and the tree and `@dojo-ng/history` follow each other, with no route table to write.

- Each node has a path: its own `path` if it sets one, otherwise `base-path` plus the ids from the root down to the node, joined with `/` (each id URI-encoded). A tree with `base-path="/explore"` gives the node `hr` &gt; `comp` &gt; `pay` the path `/explore/hr/comp/pay`.
- Selecting a row (click, Enter, or Space) emits `dj-navigate` with `{ path, label, trail }` alongside `dj-select`. `trail` is the nodes from the root to this one, each as `{ path, label }`, and ends up in the history entry, so it survives Back, Forward, and a reload in the same tab.
- When the location changes, the tree selects the node whose path matches it (an exact match, else the node with the longest path that is a prefix of the location) and expands that node's ancestors, emitting `dj-expand-change` for each. This is what makes Back reselect the right row. It does not emit `dj-navigate`, because that would loop. It does not emit `dj-select` either.
- If the location has no `trail` (a deep link, or a pasted URL), the tree adds the matched node's trail to the history entry, so a `dj-back-button` in `up` mode can name the parent.
- Ctrl-click, Cmd-click, or middle-click on a row opens its path in a new tab. Rows stay `treeitem`s and not links, because a focusable link inside a treeitem would break the tree's roving focus. Two nodes with the same path: the first in tree order wins.
- `track` needs `@dojo-ng/history` installed. Without it nothing is tracked and nothing throws.

#### Long trees

- Above `virtual-threshold` visible rows (default 200) the tree is virtual: only the rows in view (plus the focused one) are in the DOM, and the tree scrolls inside `--dj-tree-max-height` (20rem by default while virtual). Every row carries `aria-level`, `aria-setsize`, and `aria-posinset`, so assistive technology still knows its place among all of them.
- Rows have one height, measured from the first row. Keyboard, `track`, and Back all work on rows that are not rendered: the tree scrolls the active row into view first.

#### Lazy children

- A node with `hasChildren: true` and no `children` shows a chevron. Opening it, by any route (the chevron, the keyboard, spring-open, an `expanded` the app sets, or `track`), emits `dj-load-children` with `{ id }` once, and the node shows a "Loading" row under it.
- The app answers with `setChildren(id, nodes)`. The tree stores `nodes` as that node's `children` and renders them. An empty array makes the node a leaf. Answers can arrive in any order and any time; one for a node that no longer exists is ignored (the method returns false).
- On failure the app calls `setChildren(id, null, { error })`. The row under the node becomes a retry row; Enter, Space, or a click on it emits `dj-load-children` again.
- With `track`, a location below an unloaded node opens that node and so asks for its children; when they arrive the tree matches again and goes one level deeper, so a deep link emits one load per level, in order, until the node is found.

#### Checkboxes

- Set `checkable` to show a checkbox on every node. Checking is separate from selecting: Space toggles the check, Enter still selects, and clicking the box does not select the row.
- `checked` is the array of checked ids (controlled). Toggling updates it and emits `dj-check-change` with `{ id, checked, partial, pendingParents }`.
- Checking a parent checks every loaded node below it; unchecking clears them and the parent's own checked ancestors. A parent with loaded children shows what they show: all checked, some (`aria-checked="mixed"`), or none. An id in `checked` also checks everything loaded below it.
- `partial` lists the parents showing the mixed state. `pendingParents` lists checked lazy nodes whose children are not loaded; the tree cannot know what is below them, so the app resolves those on the server. Children that load later under a checked parent arrive checked.

#### Dragging rows

- Set `draggable-rows` to make every row a drag source (native HTML5 drag and drop, so a row can land on this tree, another tree, a grid, or any page element that reads the drag). The drag carries a JSON array of node ids under `drag-type` (default `application/x-dojo-tree-rows`) and the labels as `text/plain`. The preview chip shows the label, or the count for several.
- A row that is not checked drags alone. With `checkable`, a checked row drags every checked row, top-most only (a checked parent carries what is below it); that is the multi-row drag.
- Within one tree the pointer picks where a drop lands: the top edge of a row is "before", the bottom edge "after", the middle "inside". The bottom edge of an open parent is "inside", since "after" would draw above its first child. A line marks before and after (parts `row--drop-before`, `row--drop-after`); "inside" uses `row--drop-target` as a drop does. A row can go "inside" a row that has children, or any row `canDrop` accepts. A drop on a dragged row or anything below it is refused.
- The tree emits `dj-move` with `{ ids, target, position }` and changes nothing; the app edits `nodes`. A drag from another tree or a grid is a plain drop: `canDrop` and `dj-drop` as above.
- Dragging has no keyboard form, as with drops. Offer a "Move…" command (WCAG 2.5.7).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `nodes` | nodes | `TreeNode[]` | `[]` |
| `value` | value | `string` | `""` |
| `expanded` | expanded | `string[]` | `[]` |
| `expandOnRowClick` | expand-on-row-click ↻ | `boolean` | `false` |
| `canDrop` | — | `(id: string, types: readonly string[]) => boolean` | — |
| `springDelay` | spring-delay | `number` | `800` |
| `track` | track | `boolean` | `false` |
| `checkable` | checkable ↻ | `boolean` | `false` |
| `checked` | checked | `string[]` | `[]` |
| `draggableRows` | draggable-rows ↻ | `boolean` | `false` |
| `dragType` | drag-type | `string` | `"application/x-dojo-tree-rows"` |
| `virtualThreshold` | virtual-threshold | `number` | `200` |
| `basePath` | base-path | `string` | `""` |

**Slots:** `none` (content comes from `nodes`)

**Parts:** `row` (a node's clickable line), `checkbox` (the box, with `checkable`), `loading`, `row--drop-before`, `row--drop-target` (added to the row a drag would drop
on), `chevron`, `label`, `count`

**Events:** `dj-load-children` (detail `{ id }`), `dj-check-change` (detail `{ id, checked, partial, pendingParents }`, only with `checkable`), `dj-expand-change` (detail `{ id, expanded, expandedIds }`), `dj-move` (detail `{ ids, target, position }`, a drag within this tree), `dj-drop` (detail `{ id, dataTransfer }`), `dj-select` (detail `{ id }`), `dj-navigate` (detail `{ path, label, trail }`, only with `track`)

**Methods:** `setChildren(id: string, children: TreeNode[] | null, options: { error?: unknown }): boolean` (Answer a `dj-load-children`: store `children` on the node `id` and render them. For a failed load pass `null` and `{ error }`; the node then shows a retry row. Returns false when no node has that id (the tree was replaced while the load ran), and then does nothing.)

**CSS properties:** `--dj-tree-indent` (default `1.1rem`; Indentation added per nesting level.), `--dj-tree-max-height` (default `20rem`; Height the tree scrolls at while virtual.), `--dj-tree-count-color` (default `var(--dj-color-text-muted)`; Color of the trailing count badge.)


### `<dj-nav>` · `@dojo-ng/nav`

A navigation landmark that collapses into a button and a panel when there is not enough room.

This is the "hamburger menu" or "navicon" pattern. A menu button that stays collapsed on a wide desktop screen is a normal use too, not only a mobile layout. Put the links in the default slot as plain `<a>` elements.

#### When it collapses

- By default the nav collapses when its container is narrower than 45rem.
- To change that, set the `--dj-nav-collapsed` custom property on the element: 1 collapses, 0 expands. Because it is a theme token, not a breakpoint property, it can depend on the container: a nav in a narrow sidebar collapses even on a wide screen.
- The component checks again when its own size changes. After a change that does not resize it, such as a theme switch or a media query on the viewport, call `refresh()`.
- Only one arrangement is in the DOM at a time: the plain `<nav>` when expanded, or the button (and, while open, a panel around the same `<nav>`) when collapsed.

#### The panel

- `panel="drawer"` (the default) uses `<dj-slide-pane>`, which opens from the side of the reading direction.
- `panel="dropdown"` and `panel="overlay"` are drawn inside the component itself.
- `dj-nav-toggle` fires when the panel opens or closes, and `dj-nav-collapse` when the arrangement changes.

#### Accessibility

- This is a disclosure, not a menu (in APG terms): the links stay plain links in a `<nav>`, and the button has no `aria-haspopup`.

#### Tracking the app's navigation

- Set `track` and the links follow `@dojo-ng/history`, with no click handler to write. A plain left click on a link to a page of the same app (`target` absent or `_self`, no `download`, same origin, under the history `base`) dispatches `dj-navigate` and is not followed by the browser. Ctrl-, Cmd- and middle-click keep the browser's link behavior.
- The link whose path is the current location gets `aria-current="page"`, and the others lose it. The match is exact, so a link to `/orders` is not current at `/orders/7`. `dj-nav` owns `aria-current` on its links while `track` is on, and clears it when `track` goes off.
- In the collapsed arrangement the panel closes after a tracked click and focus goes to the trigger.
- It needs `@dojo-ng/history` installed. Without it, `track` does nothing and nothing throws.

#### Not built

- Toolbar-style overflow, which shows what fits and moves the rest into a menu. That is a separate component.

Need one of these? Make a request on [Discord](https://discord.gg/nReZF9QrjS) or add an issue (work item) on [Heptapod](https://foss.heptapod.net/dojo-ng/components/-/issues).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `label` | label | `string` | — |
| `open` | open ↻ | `boolean` | `false` |
| `panel` | panel ↻ | `"drawer" \| "dropdown" \| "overlay"` | `"drawer"` |
| `triggerLabel` | trigger-label | `string` | — |
| `collapsed` | collapsed ↻ | `boolean` | `false` |
| `track` | track | `boolean` | `false` |

**Slots:** default (the links — plain `<a>` elements), `trigger`

**Parts:** `trigger`, `panel`, `nav`

**Events:** `dj-nav-collapse` (detail `{ collapsed }`), `dj-nav-toggle` (detail `{ open }`), `dj-navigate` (detail `{ path, label }`)

**Methods:** `show()`, `hide()`, `toggle()`, `refresh()` (Delegates to `TokenFlagController` — the escape hatch for a runtime pin or theme switch that `ResizeObserver` cannot see (it only sees size changes).)


### `<dj-back-button>` · `@dojo-ng/nav-history`

A Back button that follows the app's navigation history.

It is built on `<dj-button>`, so keyboard use, focus, and button semantics come from there. Install `@dojo-ng/history` once at startup; the button finds it through `HistoryController`.

#### Modes

- `history` (the default) does what the browser's Back button does, and is disabled when there is nowhere to go back to. With no history installed it calls `window.history.back()` and is never disabled.
- `up` goes to the parent of the current page instead, by dispatching `dj-navigate`. The parent is the second-to-last entry of the location's `trail` when it has one (a tracked `dj-tree` supplies it), otherwise the current path with its last segment removed. At the top level, a single-segment path or a trail of one, there is no parent, and the button behaves exactly as in `history` mode.

#### Label

- In `up` mode with a parent, the label is "Back to {title}". The title is the trail entry's label, otherwise what `resolveTitle(parentPath)` returns. With no title, or in `history` mode, the label is "Back". Set `label` to replace the computed text.
- The label is recomputed on every location change, including when a trail arrives late, so it needs no timer.
- The accessible name always equals the visible label. With `icon-only`, only the arrow shows, the label becomes the accessible name, and a tooltip shows it on hover and focus.

#### Taking over

- `dj-back` fires first and can be canceled. Call `preventDefault()` to do something else (confirm unsaved changes, close a panel); the button then does nothing further.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `mode` | mode ↻ | `BackMode` | `"history"` |
| `label` | label | `string` | — |
| `iconOnly` | icon-only ↻ | `boolean` | `false` |
| `resolveTitle` | — | `(path: string) => string \| undefined` | — |

**Parts:** `button` (the composed `<dj-button>`)

**Events:** `dj-back` (cancelable, detail `{ mode, target }`), `dj-navigate` (detail `{ path, label?, trail? }`)

**Methods:** `focus(options: FocusOptions)`, `blur()`


### `<dj-forward-button>` · `@dojo-ng/nav-history`

A Forward button that follows the app's navigation history.

It is built on `<dj-button>`, so keyboard use, focus, and button semantics come from there. Install `@dojo-ng/history` once at startup; the button finds it through `HistoryController`.

- It calls Forward, and is disabled when there is nothing to go forward to: before any Back, and after a new navigation, which clears Forward. With no history installed it calls `window.history.forward()` and is never disabled.
- After a reload with `sessionStorage` blocked, history cannot know how far Forward goes, so the button stays disabled. That is harmless.
- `dj-forward` fires first and can be canceled. Call `preventDefault()` to do something else.
- The label is "Forward". Set `label` to replace it. The accessible name always equals the visible label. With `icon-only`, only the arrow shows, the label becomes the accessible name, and a tooltip shows it on hover and focus. The arrow mirrors in right-to-left layouts.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `label` | label | `string` | — |
| `iconOnly` | icon-only ↻ | `boolean` | `false` |

**Parts:** `button` (the composed `<dj-button>`)

**Events:** `dj-forward` (cancelable, empty detail)

**Methods:** `focus(options: FocusOptions)`, `blur()`


## Data display


### `<dj-board>` · `@dojo-ng/board`

A Kanban board over plain records.

Cards are the records in `data`. Lanes are the values of one field, named by `group-by`. Within a lane, cards keep their order in `data`.

#### Moving cards

- The board is controlled: it never changes `data`. Every move emits `dj-card-move`, and your app applies it and assigns the new array. The exported `applyCardMove` does that in one line.
- When the new data arrives, focus follows the moved card and the move is announced to assistive technology.
- Cards move with the move menu or the keyboard. Set `draggable` to also allow pointer and touch drag between lanes. Drag is an extra: the menu and the keyboard stay available, so dragging is never the only way to move a card.

#### Lanes and cards

- Set `lanes` explicitly when you can. It fixes the lane order, gives each lane a label, and shows empty lanes. Without it, lanes come from the values found in `data`.
- `renderCard` supplies the card content. The board draws it inside its own accessible card shell, so a custom card cannot break accessibility. Without `renderCard`, each card is a `dj-card` showing the `card-title` field.
- Work-in-progress limits are advisory: the lane shows a count such as `3/5` and gets a style hook when it is over the limit, but moves are never blocked.

#### Keyboard

The board is one tab stop.

- The arrow keys move between cards and lanes; Home and End move within a lane.
- Enter activates the card.
- Space or M opens the move menu.
- Ctrl+arrow (Cmd+arrow on a Mac) moves the card itself.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `data` | — | `Card[]` | `[]` |
| `lanes` | — | `BoardLane[]` | `[]` |
| `groupBy` | group-by | `string` | `"status"` |
| `cardKey` | card-key | `string` | `"id"` |
| `cardTitle` | card-title | `string` | `"title"` |
| `label` | label | `string` | — |
| `renderCard` | — | `(card: Card) => TemplateResult` | — |
| `draggable` | draggable ↻ | `boolean` | `false` |

**Slots:** `none` (cards come from `data`)

**Parts:** `board`, `lane`, `lane-over`, `lane-header`, `lane-title`, `lane-count`, `lane-body`, `card`, `move-button`, `lane${over`, `?`

**Events:** `dj-card-move` (detail `{ card, key, from, to, fromIndex, toIndex }`; the board never
applies it itself), `dj-card-click` (detail `{ card, key }`)

**Methods:** `effectiveLanes(): BoardLane[]` (The lanes to display: the `lanes` property, or distinct `group-by` values in data order.)


### `<dj-list>` · `@dojo-ng/list`

A single-select list, or a menu, built from `options`.

Coming from Dojo's Listbox? Use this component: it has the listbox role and keyboard model that Listbox had. The list is form-associated and submits `value`.

#### Keyboard

The list is one tab stop (the active-descendant pattern).

- The arrow keys, Home, End, PageUp, and PageDown move the active item.
- Typing a letter (or the start of a label) moves to the next option whose label starts with it.
- Enter or Space selects it.
- On focus with nothing active, the selected option becomes active.

#### Long lists

- Above `virtual-threshold` rows (default 200, dividers included) the list is virtual: only the rows in view plus a few either side are in the DOM. Keyboard and type-ahead still cover every option, and the active option is always rendered.
- Every row has one height, `--dj-list-item-height`, or the first option's height measured once. Labels stay on one line and are cut with an ellipsis.
- The list scrolls inside `--dj-list-max-height` (20rem by default while virtual).
- Rendered options carry `aria-posinset` and `aria-setsize`, so a screen reader reports "item 812 of 5,000".
- `dj-scroll-end` fires when the user scrolls (or moves) within a few rows of the end, once per option count. Use it to load the next page.

#### Multiple selection

- With `multiple`, choosing an option toggles it, `value` is a string array, and the listbox is `aria-multiselectable`. The form value has one entry per value under `name`.
- In markup, give the starting values as a JSON array: `value='["a","b"]'`.

#### Options

- An option can carry `hint`, short text at the end of its row such as a keyboard shortcut.
- `{ heading: true, label }` is a group heading: it shows the label, cannot be chosen or highlighted, and is not counted in `aria-setsize`.
- `menu` switches the roles to `menu` and `menuitem`.
- `loading` shows a spinner.

#### Reordering

- With `reorderable`, items can be dragged with a pointer or touch, or moved with the keyboard: Space to grab, the arrow keys to move, Space to drop, and Escape to cancel.
- Reordering is controlled: the list emits `dj-reorder`, and you reorder `options`.
- Reordering is off while the list is virtual; the list warns once in the console.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `options` | options | `ListOption[]` | `[]` |
| `multiple` | multiple ↻ | `boolean` | `false` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `menu` | menu | `boolean` | `false` |
| `loading` | loading | `boolean` | `false` |
| `reorderable` | reorderable ↻ | `boolean` | `false` |
| `virtualThreshold` | virtual-threshold | `number` | `200` |

**Parts:** `list`, `item`, `drop-indicator`

**Events:** `dj-scroll-end`, `change`, `dj-reorder`

**Methods:** `checkValidity(): boolean`, `focus(options: FocusOptions)`, `moveActive(delta: 1 | -1)` (Move the highlighted (active) option by one selectable step, wrapping; skips disabled items and dividers.), `activateFirst()` (Highlight the first selectable option (skipping disabled items and dividers); clears the highlight if none.), `chooseActive(): boolean` (Select the active option, firing the normal `change`. Returns false and fires nothing if none is active.)


### `<dj-grid>` · `@dojo-ng/grid`

A data grid from `columns` + `rows`. Click a sortable header to sort (emits `dj-sort`). Functional core: no virtualization, paging, editing, or column resize yet. Part: `table`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `columns` | columns | `GridColumn[]` | `[]` |
| `rows` | rows | `Record<string, unknown>[]` | `[]` |

**Parts:** `table`

**Events:** `dj-sort`


### `<dj-data-grid>` · `@dojo-ng/data-grid`

A virtualized, sortable, selectable data grid built on TanStack Table and TanStack Virtual.

Give it `columns`, `data`, and a `height`. The core covers columns, in-memory data, sorting, virtual rows, row selection, keyboard row navigation, and calculated columns (`GridColumn.compute`). Everything else is a plugin. The grid has ARIA role `grid`.

#### Size

- `height` is the height of the rows' viewport only. The header strip (one row, plus one per plugin that adds a sub-header) and the 1px border are added on top, so the element is taller than `height`: `height="200px"` gives about 238px.
- The grid always fills that height. With fewer rows than fit, the space under the last row stays blank inside the border. Size `height` to the data (for example `rowHeight` times the row count) if you do not want that.
- The chrome regions (`chrome-top`, `chrome-bottom`) are drawn only by plugins that supply them, and sit outside the bordered grid, so with no such plugin nothing is drawn above or below it.

#### Plugins

- Filtering, pagination, inline editing, tree rows, grouping, CSV export, and master-detail are plugins. Pass an array of plugin objects to the `plugins` property, from JavaScript only.
- A recommended order: one structural plugin first (`treePlugin` or `groupsPlugin`, never both), then `editPlugin`, `cellComponentsPlugin`, and `formatsPlugin`, then the plugins that only add controls (`filterPlugin`, `paginationPlugin`, `exportPlugin`, `detailPlugin`).
- Changing `plugins` rebuilds the table, so set it once, early.

#### Opening rows: `activation`

`activation` decides what a plain click or Enter means on a row.

- `"none"` (the default): click, Space, and Enter all toggle selection.
- `"click"` (the mail and preview-pane idiom) or `"double"` (the file-manager idiom): a plain click, or a double click, opens the row and emits `dj-activate` with `{ row, index }`, where `row` is the original row data. Selection does not change.
- With activation on, Enter opens the row and Space selects it.
- Modifier clicks always select and never open: Ctrl or Cmd-click toggles a row, and Shift-click selects a range when the checkbox column from `@dojo-ng/data-grid-select` is installed (without it, Shift-click only moves the active row).
- `"double"` uses the browser's own `dblclick`, so the two clicks inside a double click never open the row on their own.
- Activation works with any `selection-mode`, including `"none"`, so a read-only list can have clickable rows.
- To open rows by clicking while the user also builds a set for bulk actions, combine `activation="click"`, `selection-mode="multiple"`, and the checkbox column from `@dojo-ng/data-grid-select`.

#### Rendered rows: `dj-range-change`

- `dj-range-change` fires when the window of rendered rows moves, so you can load data in and out, or load more at the end of the list.
- The detail is `{ start, end, count, rendered }`: the first and last rendered row index (inclusive), the total number of rows, and the list of rendered indexes.
- The range includes the 8 extra rows the grid renders beyond each edge of the viewport. It is what the grid has rendered, not what the user can see, so fetching this range never leaves a gap.
- To load more at the end: `if (e.detail.end >= e.detail.count - 1) loadMore()`.
- When nothing is rendered, `start` and `end` are -1 and `count` is the real count.
- The event fires after rendering and only when `(start, end, count)` changes, so setting `data` in the handler is safe.

#### Focus and the active row

- `focus()` on the host moves focus into the grid, so a consumer can return the keyboard to it (after closing a dialog, say) without reaching into the shadow root.
- The grid shows a focus ring when it has keyboard focus, and the active row gets a stronger marker while the grid is focused.
- The active row (the keyboard cursor) and each selected row carry extra parts, `row--active` and `row--selected`, alongside `row`, so a consumer can restyle them: `dj-data-grid::part(row--selected) { color: inherit }`. Plugin-contributed row parts (from `@dojo-ng/data-grid-rowstate`) are kept alongside them. Match rows with `[part~="row"]`, not `[part="row"]`, since a row can carry several parts.
- `dj-active-change` fires when the user moves the active row with the keyboard or a click, with detail `{ index, row }`, where `row` is the original row data. Setting `activeIndex` from code does not fire it, the same way setting a native input's `value` fires no `change`.

#### Keyboard

- The grid is one tab stop. ArrowUp and ArrowDown move a row. PageUp and PageDown move a screen. In the default row mode, Home and End go to the first and last row, Space selects, and Enter activates (see `activation`).
- With `navigation="cell"`, Left and Right follow visible columns (mirrored in RTL). Home and End move within the row, Ctrl+Home and Ctrl+End reach the grid corners. The active cell exposes `part="cell--active"`. Moving the cursor adds `columnId` to `dj-active-change`, including on unloaded rows.
- In cell mode Enter or F2 enters an editor or focuses the first widget. Tab and Shift+Tab cycle between widgets in that cell. Escape returns to cell navigation.
- Ctrl+C or Command+C copies selected rows in row mode, or the current cell in cell mode. A toolbar button can call `copySelection()` from its click handler.
- Sorting from the keyboard: ArrowUp on the first row moves to the header row. Left and Right move between headers (mirrored in right-to-left layouts), Home and End go to the first and last header, Enter or Space sorts the column, and ArrowDown returns to the first row.
- A sortable header holds a `<button part="sort-button">`, which is not a tab stop of its own. `aria-sort` is `ascending` or `descending` on the sorted column and absent elsewhere. A column with `sortable: false` gets no button, so a plugin control in its header (the select-all checkbox) is never inside one.
- Keys typed into a control inside the grid (a filter input, an edit field) go to that control, not the grid.

#### Copying to a spreadsheet

- Use row mode to copy a selection across visible data columns in display order. In cell mode the active cell takes precedence over selected rows. The clipboard gets tab-separated text and an HTML table. Both use the displayed value from `formatsPlugin` when available.
- `await grid.copySelection()` returns true after writing to the clipboard. It returns false when nothing can be copied or the browser denies access. Use HTTPS or localhost and call the method directly from a user gesture. Text inputs keep their native copy shortcut.
- With remote select-all, only loaded rows are copied. The grid excludes deselected rows and announces the limitation. Copying never fetches missing rows.
- Cell range selection and spreadsheet paste are planned for the enterprise layer.

#### Columns: `columnState`

- `columnState` is the user's column layout: `{ sizing, order, pinning, visibility }`. `sizing` holds pixel widths by column id, `order` every column id in display order, `pinning` the ids pinned to the inline `start` and `end`, and `visibility` `false` for each hidden column.
- Set it from saved settings to restore a layout. Ids the grid no longer has are dropped, and columns added since come back at their declared place. Setting it emits nothing.
- `dj-column-state-change` fires with the whole state when the user changes the layout through a plugin, so storing it is one listener: store `e.detail`, set `columnState` on load.
- Pinned columns stay put while the body scrolls sideways (`position: sticky`, so right-to-left layouts mirror them). A pinned column needs a fixed width; one with a flexible track is measured once and kept at that width. `GridColumn.pinned` sets the starting value.
- `minWidth` and `maxWidth` on a column limit its width, and `minWidth` is also the floor of a flexible track. When the columns are wider than the grid, the body scrolls sideways and the header follows. In row mode, Left and Right scroll horizontally.
- The UI to resize, reorder, pin, and hide columns is the `columnsPlugin` from `@dojo-ng/data-grid-columns`. A plugin column placed before every app column (the checkbox column) stays first, and joins the pinned start group when there is one.

#### Printing

- When the page is printed, every row becomes part of a real `<table>` with a `<thead>`, and browsers repeat the header on each printed page. This does not apply to rows drawn by the detail plugin (`@dojo-ng/data-grid-detail`).
- Safari does not repeat the table header on each printed page. This is a WebKit limitation with no reliable CSS fix.

#### Rows from a server: `rowCount`

Set `rowCount` to the total number of rows on the server to turn on remote mode. `data` is then ignored, the scrollbar is sized from `rowCount`, and the grid asks for the rows it needs.

The recipe:

- Give the grid `columns`, `rowCount`, and a `getRowId`, so selection survives rows being dropped from the cache.
- Listen for `dj-rows-request`, detail `{ start, end, epoch, reason }`: an inclusive, block-aligned range of absolute indices. Fetch those rows, in the order `grid.sorting` names, and answer with `grid.setRows(start, rows, epoch)`, passing back the request's `epoch`.
- `reason` is `"range"` for rows coming on screen and `"selection"` for a Shift range waiting on rows. Answer both the same way.
- Rows not loaded yet render as placeholder rows (part `row--placeholder`, `aria-busy="true"`). Plugin cell and row hooks are not called for them.

The epoch rule:

- The grid starts a new epoch whenever the list changes under it: `insertRows`, `removeRows`, `resetRows`, and a sort. `setRows` with an older epoch keeps nothing and returns `false`, and the grid asks again for any rows still needed. So a host never has to cancel requests or reconcile late answers; it only passes the epoch back.

Loading and the cache:

- Rows load in blocks of `blockSize` (default 100), so a block is never fetched twice in an epoch.
- The grid keeps at most `cacheSize` rows (default 2,000) and drops the blocks farthest from the screen first. Blocks on screen are never dropped.
- After a jump of more than one screen (a scrollbar drag, End), the grid waits until the rows on screen have held still for `settleMs` (default 100) before asking.

Indices, keyboard, and changes:

- Every index is absolute: `activeIndex`, event indices, and `aria-rowindex` count from the top of the full list, loaded or not. End goes to `rowCount - 1`. When the active row is not loaded yet, `dj-active-change` fires with `row: undefined`, then again with the row once it arrives. `dj-activate` does nothing on a placeholder.
- Sorting is the host's job. A header click updates `sorting`, emits `dj-sort`, drops the cached rows, scrolls to the top (the active row goes to 0), and requests the top rows in a new epoch. The grid never reorders rows it is given.
- When rows are added or removed on the server, call `insertRows(index, rowsOrCount)` or `removeRows(index, count)`. Cached rows, `activeIndex`, and the Shift anchor move with their rows, and a change above the screen scrolls by the same amount so nothing on screen jumps. For anything else, `resetRows()`. `getVisibleRange()` and `scrollToIndex()` let a host keep the user's place across a refresh.

Selection:

- Select all means every row on the server, loaded or not: `selectAll()` turns on `allSelected`, and `rowSelection` then holds the rows the user deselected. `clearSelection()` turns it off.
- `dj-selection-change` carries `{ rows, ids, all, except, count }`. `rows` is only the loaded selected rows, so act on `ids` (or `all` and `except`) and `count`. `grid.selection` returns the same without `rows`. Inserts, removals, resets, and sorts keep select all on.
- A Shift range (`@dojo-ng/data-grid-select`) over rows that are not loaded asks for them and selects once they have all arrived. If the list changes first, the range is dropped.

Plugins:

- Supported: `selectColumnPlugin`, `rowDragPlugin` (its events carry the same `selection`), `rowStatePlugin`, `cellComponentsPlugin`, `formatsPlugin`, and `columnsPlugin`.
- Not supported, because they need every row on the client: `treePlugin`, `groupsPlugin`, `filterPlugin`, `paginationPlugin`, `editPlugin`, `detailPlugin`, and `exportPlugin`. The grid leaves them out and logs one console warning naming them. Filter, group, and thread on the server instead.

Limits:

- Rows have a fixed height (`rowHeight`).
- Printing prints the cached rows only, not the whole list.
- Browsers stop growing an element at about 17.8 million px (Firefox; Chromium and WebKit allow about 33 million). At the default 36 px row that is about 490,000 rows; past that the scrollbar cannot reach the end. Lower `rowHeight` raises the limit.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `columns` | columns | `GridColumn[]` | `[]` |
| `data` | data | `Row[]` | `[]` |
| `selectionMode` | selection-mode ↻ | `SelectionMode` | `"none"` |
| `activation` | activation ↻ | `ActivationMode` | `"none"` |
| `rowHeight` | row-height | `number` | `36` |
| `height` | height | `string` | `"20rem"` |
| `plugins` | — | `DataGridPlugin[]` | `[]` |
| `rowCount` | row-count | `number` | — |
| `blockSize` | block-size | `number` | `100` |
| `settleMs` | settle-ms | `number` | `100` |
| `cacheSize` | cache-size | `number` | `2000` |
| `navigation` | navigation ↻ | `"row" \| "cell"` | `"row"` |

**Parts:** `grid`, `head`, `row`, `row--active`, `row--selected`, `row--placeholder`, `cell`, `cell--active`, `chrome-top`, `chrome-bottom`, `subhead`, `sort-button`, `detail`

**Events:** `dj-selection-change` (detail `{ rows, ids, all, except, count }`), `dj-rows-request` (detail `{ start, end, epoch, reason }`,
remote mode only), `dj-column-state-change` (detail: the `columnState`), `dj-sort`, `dj-range-change` (detail `{ start, end, count, rendered }` — inclusive
first and last rendered row-model indices, the total row count, and the full index list; `start`
and `end` are -1 when nothing is rendered), `dj-active-change` (detail `{ index, row }` plus `columnId` in cell mode), `dj-activate` (detail `{ row, index }`, where `row` is
the original row data)

**Methods:** `focus(options: FocusOptions)` (Forward focus to the element that owns the keyboard (the `role="grid"` div). The print table also carries `part="grid"`, so this selects by class, not by part.), `blur()`, `setRows(start: number, rows: Row[], epoch: number): boolean` (Remote mode: answer a `dj-rows-request`. `start` is the absolute index of `rows[0]`; pass back the request's `epoch`. Returns `false`, and keeps nothing, when the epoch is stale (the list changed since the request) or the grid is not in remote mode.), `selectAll()` (Select every row. In remote mode this is every row on the server, loaded or not (`allSelected`); elsewhere it selects every row in the row model. Needs `selectionMode="multiple"`. Emits `dj-selection-change`.), `clearSelection()` (Deselect every row and turn `allSelected` off. Emits `dj-selection-change` if anything was selected.), `resetRows({ keepScroll = true }: { keepScroll?: boolean } = {})` (Remote mode: drop every cached row and ask again for the rows on screen. Call it when the list changed in a way inserts and removals cannot describe. Starts a new epoch, so answers to earlier requests are ignored. `keepScroll: false` also scrolls to the top.), `insertRows(index: number, rowsOrCount: Row[] | number)` (Remote mode: `rowsOrCount` rows were added on the server at absolute index `index`. Pass the new rows to cache them, or a count to show placeholders the grid will request. Cached rows, `rowCount`, `activeIndex`, and the select plugin's Shift anchor move down with their rows; selection is by id and does not move. When the insert is above the first visible row, the view scrolls by the same amount so the rows on screen stay put. Starts a new epoch, so answers to earlier requests are ignored. Does nothing outside remote mode.), `removeRows(index: number, count: number)` (Remote mode: rows `index..index + count - 1` were removed on the server. Cached rows after them, `rowCount`, `activeIndex`, and the select plugin's Shift anchor move up. When the active row is removed, the row that slides into the first removed slot becomes active (clamped to the last row); this is silent, like any programmatic `activeIndex` change. Rows removed above the first visible row scroll the view by the same amount, so the rows on screen stay put. Starts a new epoch. Does nothing outside remote mode.), `scrollToIndex(index: number, { align = "auto" }: { align?: "start" | "center" | "end" | "auto" } = {})` (Scroll so row `index` is in view. `align` is `"start"`, `"center"`, `"end"`, or `"auto"` (the default: scroll only as far as needed). In remote mode the index is absolute. Works in both modes.), `getVisibleRange(): VisibleRange` (The first and last row (inclusive) inside the viewport, without the overscan rows the grid also renders. A row partly in view counts. In remote mode the indices are absolute. Both are -1 when there are no rows. A host can read it before a refresh to keep what the user was looking at in place.), `copySelection(): Promise<boolean>` (Copy selected rows or the active cell. Call from a user gesture, e.g. a toolbar button. Returns false for an empty selection, an unloaded cell or an unavailable clipboard.), `toggleAt(index: number)`, `activateAt(index: number)` (Emit `dj-activate` for a row-model index. Fires regardless of `selectionMode` (a read-only list with clickable rows is a real case) but never under `activation="none"`.)

**CSS properties:** `--dj-data-grid-placeholder` (The bar drawn in each cell of a row that is not loaded yet.)


### `<dj-calendar>` · `@dojo-ng/calendar`

A form-associated month-grid date picker. `value` is an ISO date (yyyy-mm-dd). Localizes month and weekday names via Intl (set `locale`). Keyboard: arrows move by day/week, PageUp/PageDown change month, Enter/Space select. `min`/`max` (ISO) bound selection. Composes `<dj-icon>` for navigation.

Functional core; year-picker popup and range selection are deferred. Parts: `header`, `grid`, `day`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `value` | value | `string` | `""` |
| `name` | name ↻ | `string` | — |
| `min` | min | `string` | — |
| `max` | max | `string` | — |
| `locale` | locale | `string` | — |
| `firstDayOfWeek` | first-day-of-week | `number` | `0` |

**Parts:** `header`, `grid`, `day`

**Events:** `change`

**Methods:** `checkValidity(): boolean`


### `<dj-avatar>` · `@dojo-ng/avatar`

Circular/rounded/square avatar from an image `src` or slotted initials/icon. Part: `base`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `type` | type ↻ | `"circle" \| "square" \| "rounded"` | `"circle"` |
| `size` | size ↻ | `"small" \| "medium" \| "large"` | `"medium"` |
| `src` | src | `string` | — |
| `alt` | alt | `string` | — |
| `secondary` | secondary ↻ | `boolean` | `false` |
| `outline` | outline ↻ | `boolean` | `false` |

**Slots:** default

**Parts:** `base`


### `<dj-badge>` · `@dojo-ng/badge`

A small count or status label that decorates other content.

Put the content in the default slot. Set `variant` for the color and `pill` for fully rounded ends.

#### Accessibility

- A badge is presentational and has no ARIA role.
- When a badge shows a count for a control, such as an unread count on a button, put the accessible name on the control, not on the badge: `aria-label="Notifications, 4 unread"`. Assistive technology then reads the meaning, not a bare number.

#### Colors

- Each variant uses the theme's semantic `--dj-color-*-600` scale.
- To change one badge, set `--dj-badge-background` and `--dj-badge-color` on it.

Content is the default slot.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `variant` | variant ↻ | `BadgeVariant` | `"neutral"` |
| `pill` | pill ↻ | `boolean` | `false` |

**Slots:** default

**Parts:** `base` (the badge box)

**CSS properties:** `--dj-badge-background` (default `per-variant semantic color`; Background fill; defaults to the variant's `--dj-color-*-600` scale.), `--dj-badge-color` (default `var(--dj-color-neutral-0)`; Text color.), `--dj-badge-radius` (default `var(--dj-input-border-radius-small)`; Corner radius (ignored when `pill` is set).), `--dj-badge-font-size` (default `0.75rem`; Badge text size.)


### `<dj-chip>` · `@dojo-ng/chip`

Compact label/tag. Label in the default slot, optional icon in the `icon` slot. `clickable` wraps the body in a real `<button>` (native Enter/Space; the click bubbles from the host); `closeable` shows a separate close `<button>` that emits `dj-close`. The two are siblings, never nested, so a clickable + closeable chip stays valid ARIA. Parts: `root`, `action`, `close`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `disabled` | disabled ↻ | `boolean` | `false` |
| `checked` | checked ↻ | `boolean` | `false` |
| `clickable` | clickable | `boolean` | `false` |
| `closeable` | closeable | `boolean` | `false` |
| `closeLabel` | close-label | `string` | — |

**Slots:** `icon`, default

**Parts:** `root`, `action`, `close`

**Events:** `dj-close`


### `<dj-icon>` · `@dojo-ng/icon`

A presentational icon.

Supply a glyph in one of two ways: set `type` to the name of an icon registered with `registerIcon` or `registerIcons`, or slot an inline `<svg>`.

#### Accessibility

- Set `alt-text` when the icon carries meaning. It becomes the accessible name.
- Without `alt-text`, the icon is hidden from assistive technology (`aria-hidden`).

#### SVG requirements

- A registered SVG must have a `viewBox`. dj-icon sizes a glyph by stretching it to fill the icon box, and an `<svg>` scales its artwork only when it has a `viewBox`.
- An SVG without a `viewBox` gets a box of the right size, but its artwork is clipped or not scaled. `registerIcon` and `registerIcons` log one console warning for each such icon, and they do not change the SVG.
- dj-icon's own sizing overrides any `width` or `height` attributes on a registered SVG.
- A slotted inline `<svg>` follows the same rules.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `type` | type | `string` | `""` |
| `size` | size ↻ | `IconSize` | — |
| `altText` | alt-text | `string` | — |

**Slots:** default

**Parts:** `base`

**CSS properties:** `--dj-icon-color` (default `currentColor`; Icon color.)


### `<dj-result>` · `@dojo-ng/result`

A status/result block with an icon, title, subtitle, content, and actions. `status` (success|error|alert|info) sets a default icon + color; override via the `icon` slot. Slots: `icon`, default (content), `actions`. Parts: `root`, `status`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `title` | title | `string` | `""` |
| `subtitle` | subtitle | `string` | `""` |
| `status` | status ↻ | `"alert" \| "error" \| "info" \| "success"` | — |

**Slots:** `icon`, default (content), `actions`

**Parts:** `root`, `status`


### `<dj-text>` · `@dojo-ng/text`

Typographic wrapper. size/weight/uppercase/truncated/inverse. Part: `base`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `size` | size | `"x-small"\|"small"\|"medium"\|"large"\|"x-large"\|"xx-large"` | `"medium"` |
| `weight` | weight | `"light"\|"normal"\|"heavy"` | `"normal"` |
| `inverse` | inverse | `boolean` | `false` |
| `truncated` | truncated | `boolean` | `false` |
| `uppercase` | uppercase | `boolean` | `false` |

**Slots:** default

**Parts:** `base`


## Charts


### `<dj-chart>` · `@dojo-ng/chart`

A themeable, accessible SVG chart.

Set `data` (an array of rows) and `series`. The chart is built on D3's scales and shapes, but the SVG is real DOM owned by the component, so you can theme it with `--dj-*` tokens and `::part()`, and assistive technology can read it. It is not a form control.

#### Chart types

`type` selects the mark:

- Cartesian (`line`, `area`, `bar`) reads `category-key` for the x axis.
- X/Y (`scatter`, `bubble`) reads `x-key` for a numeric x, and `size-key` for the bubble radius.
- Radial (`pie`, `donut`) draws one series as slices by category.
- `stacked` stacks bars and areas. A series can override `type` to make a combination chart.

#### Interaction

- `legend-toggle` lets users show and hide a series from its legend item.
- `brush` adds an overview strip below a cartesian chart for choosing the visible range of categories. Double-click the strip to reset it.

#### Live data

- `appendData()` adds rows without rebuilding the `data` array, for cheap live updates. `max-points` limits how many rows it keeps.

#### Sizing

- The chart fills its container's width and takes its height from `--dj-chart-height` (default `18rem`). Set that property to resize it.
- A fixed `height` on a wrapper element does not limit the chart, and a wrapper shorter than the chart lets the legend overflow. The legend sits below the plot, inside that height.

#### Accessibility

- A visually hidden data table is the accessible equivalent of the chart.
- The chart has `role="img"` and a generated summary.
- Animation follows `prefers-reduced-motion`.
- The series colors are the `--dj-chart-1` to `--dj-chart-8` tokens.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `data` | — | `ChartDatum[]` | `[]` |
| `series` | — | `ChartSeries[]` | `[]` |
| `categoryKey` | category-key | `string` | `""` |
| `type` | type ↻ | `ChartType` | `"line"` |
| `orientation` | orientation ↻ | `"vertical" \| "horizontal"` | `"vertical"` |
| `stacked` | stacked | `boolean` | `false` |
| `showLegend` | show-legend | `boolean` | `true` |
| `showGrid` | show-grid | `boolean` | `true` |
| `xLabel` | x-label | `string` | — |
| `yLabel` | y-label | `string` | — |
| `yLabelRight` | y-label-right | `string` | — |
| `label` | label | `string` | — |
| `markers` | markers | `boolean` | `false` |
| `xKey` | x-key | `string` | `""` |
| `sizeKey` | size-key | `string` | — |
| `innerRadius` | inner-radius | `number` | — |
| `centerLabel` | center-label | `string` | — |
| `centerSubLabel` | center-sub-label | `string` | — |
| `legendToggle` | legend-toggle | `boolean` | `false` |
| `brush` | brush | `boolean` | `false` |
| `numberFormat` | — | `Intl.NumberFormatOptions` | — |
| `formatY` | — | `(value: number) => string` | — |
| `formatX` | — | `(category: string) => string` | — |
| `maxPoints` | max-points | `number` | `0` |
| `renderer` | renderer ↻ | `ChartRenderer` | `"svg"` |
| `missing` | missing ↻ | `MissingMode` | `"gap"` |
| `pointLabels` | point-labels | `boolean` | `false` |
| `formatPoint` | — | `(value: number, row: ChartDatum, series: ChartSeries) => string` | — |
| `yScale` | y-scale ↻ | `ScaleKind` | `"linear"` |
| `yScaleRight` | y-scale-right ↻ | `ScaleKind` | `"linear"` |
| `plugins` | — | `ChartPlugin[]` | `[]` |

**Slots:** `fallback`

**Parts:** `plot`, `axis`, `grid`, `series`, `bar`, `line`, `point`, `slice`, `legend`, `legend-item`, `brush-handle`, `tooltip`, `plot-canvas`, `center-label`, `center-sub-label`, `point-labels`, `point-label`, `fallback`

**Events:** `dj-legend-toggle` (detail `{ key, hidden }`), `dj-hover` (detail `{ category }` or `null`; cartesian and radial)

**Methods:** `appendData(rows: ChartDatum[])` (Append rows without rebuilding `data` yourself: cheap live updates for streaming sources. Multiple calls within the same animation frame coalesce into a single `data` assignment. Trims from the front to `max-points` when set, and clears an active brush selection (its indices are into the pre-append data and would otherwise point at the wrong window).), `toSvg(): string` (Serializes the current plot as a standalone SVG string: presentational styles inlined (no external stylesheet or theme tokens needed to render it correctly elsewhere) and, when the canvas renderer is actually in effect (`effectiveRendererNow`, never the raw `renderer` property — they differ whenever a fallback applies, and a chart that asked for canvas but fell back must not get an empty bitmap composited over it), its drawn bitmap composited in at the same position and stacking it renders on screen. `""` when the chart isn't {@link ready} (no data, zero measured size) — the same gate `render()` uses for its placeholder.), `toPng(scale): Promise<Blob>` (Rasterizes {@link toSvg}'s output to a PNG `Blob` at `scale`× (default 2, for retina and for print). Rejects if the chart isn't {@link ready} ({@link toSvg} would return `""`).)

**CSS properties:** `--dj-chart-height` (default `18rem`; Overall chart height (width fills the container).), `--dj-chart-label-size` (default `0.6875rem`; Point-label font size.), `--dj-chart-label-color` (Point-label text color; defaults to `--dj-color-text`.), `--dj-chart-label-halo` (Point-label halo stroke; defaults to `--dj-color-background`.), `--dj-chart-1` (default `#2563eb`; Categorical series color 1.), `--dj-chart-2` (default `#16a34a`; Categorical series color 2.), `--dj-chart-3` (default `#d97706`; Categorical series color 3.), `--dj-chart-4` (default `#dc2626`; Categorical series color 4.), `--dj-chart-5` (default `#7c3aed`; Categorical series color 5.), `--dj-chart-6` (default `#0891b2`; Categorical series color 6.), `--dj-chart-7` (default `#db2777`; Categorical series color 7.), `--dj-chart-8` (default `#65a30d`; Categorical series color 8.)


### `<dj-sparkline>` · `@dojo-ng/chart`

A tiny inline chart of one numeric series, with no axes, grid, legend, tooltip, or margins.

`data` is a plain array of numbers. For a full chart with axes and interaction, use `<dj-chart>`: the sparkline shares its math but is a separate, much smaller component.

#### Live data

- `push()` appends one or more values without rebuilding `data`, for cheap live updates. `max-points` limits how many values it keeps.

#### Accessibility

- With a `label`, the sparkline has `role="img"`, that name, and a generated summary ("N points, min X, max Y, last Z") in the page's locale.
- Without a `label` it is `aria-hidden`. That is the common case, when text next to it already states the value, as in a row of key figures with a trend beside each number.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `data` | — | `number[]` | `[]` |
| `type` | type ↻ | `SparklineType` | `"line"` |
| `label` | label | `string` | — |
| `marker` | marker ↻ | `boolean` | `false` |
| `min` | min | `number` | — |
| `max` | max | `number` | — |
| `maxPoints` | max-points | `number` | `0` |

**Parts:** `base`, `marker`

**Methods:** `push(value: number | number[])` (Append one or more values without rebuilding `data` yourself. Multiple calls within the same animation frame coalesce into a single `data` assignment. Trims from the front to `max-points` when set. Sparklines have no transitions, so nothing else changes on append.)

**CSS properties:** `--dj-sparkline-width` (default `8em`; Host width.), `--dj-sparkline-height` (default `1.5em`; Host height.), `--dj-sparkline-color` (Line/area/bar color; defaults to dj-chart's series-1 token (`--dj-chart-1`, #2563eb).), `--dj-sparkline-marker-size` (default `0.25em`; Diameter of the last-point marker dot.)


## Editing


### `<dj-rich-text>` · `@dojo-ng/rich-text`

A form-associated WYSIWYG editor built on Lexical.

The value is HTML by default. Formatting, headings, lists, links, and other content types come from plugins, through the same plugin API that third-party plugins use.

#### Plugins

- Bold, italic, underline, undo, and redo are the default plugin set, `defaultPlugins`.
- Setting `plugins` replaces the defaults, so spread `...defaultPlugins` to keep them.
- Lexical needs its node types when the editor is created, so changing `plugins` later rebuilds the editor, keeping its content. Set `plugins` before `value`.
- `format` selects another serializer that a plugin contributes, such as Markdown.

#### The value

- `value` can be read and written at any time. Writing it replaces the whole document, clears the selection and the undo history, and does not emit `dj-change`, like a native input's `value`.
- `dj-change` fires when the user edits the content.

#### Pasting

- Pasted HTML is cleaned against an allowlist by default. Scripts, styles, event handlers, inline styles, and unsafe `javascript:` and `data:` URLs are removed. Unknown tags are removed but their text is kept.
- Set `sanitizePaste = false` from JavaScript to turn this off, or set `pasteSanitizer` to your own `(html) => html` function. The default is exported as `sanitizeHtml`.
- Plain-text pastes are not cleaned, since they contain no markup.

#### Light DOM

- The editable area renders in the light DOM, because Lexical's selection handling is not reliable inside a shadow root. `--dj-*` theme tokens still apply.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `value` | value | `string` | `""` |
| `name` | name ↻ | `string` | — |
| `label` | label | `string` | — |
| `placeholder` | placeholder | `string` | `""` |
| `disabled` | disabled ↻ | `boolean` | `false` |
| `plugins` | — | `RichTextPlugin[]` | `[]` |
| `format` | format ↻ | `string` | `"html"` |
| `sanitizePaste` | — | `boolean` | `true` |
| `pasteSanitizer` | — | `(html: string) => string` | — |

**Events:** `dj-change`

**Methods:** `checkValidity(): boolean`, `focus(o: FocusOptions)`, `setHtml(htmlString: string)` (Replace the document with the given HTML (regardless of the active `format`).)


## Feedback


### `<dj-alert>` · `@dojo-ng/alert`

An inline status banner.

It sits in the page flow, next to the content it concerns. For a short message that floats and goes away, use `dj-snackbar`. For a full-page outcome, use `dj-result`.

#### Showing and closing

- An alert in markup shows by default (`open` is true).
- `close()` hides it and emits `dj-close`. A closed alert takes no space.
- Add `closable` for a close button. Its label is the localized `close` message.

#### Variants

- `info` and `success` announce politely (`role="status"`).
- `warning` and `danger` announce immediately (`role="alert"`).
- Each variant has a default icon. Replace it with the `icon` slot.
- Colors come from the theme's semantic scales. To change one alert, set `--dj-alert-background`, `--dj-alert-color`, and `--dj-alert-accent-color` on it.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `variant` | variant ↻ | `AlertVariant` | `"info"` |
| `closable` | closable | `boolean` | `false` |
| `open` | open ↻ | `boolean` | `true` |

**Slots:** default (the message), `icon` (replaces the default variant glyph)

**Parts:** `base`, `icon`, `message`, `close`

**Events:** `dj-close` (after the alert closes)

**Methods:** `close()` (Close the alert: hides it and emits `dj-close` once. No-op if already closed.)

**CSS properties:** `--dj-alert-background` (default `per-variant tint`; Banner background; defaults to the variant's `--dj-color-*-100`.), `--dj-alert-color` (default `per-variant ink`; Text color; defaults to the variant's `--dj-color-*-700`.), `--dj-alert-accent-color` (default `per-variant accent`; Icon + leading-border color; defaults to the variant's `--dj-color-*-600`.), `--dj-alert-radius` (default `var(--dj-input-border-radius-medium)`; Corner radius.)


### `<dj-progress>` · `@dojo-ng/progress`

Determinate progress bar. value within min..max; `show-output` shows percent. Part: `bar`.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `min` | min | `number` | `0` |
| `max` | max | `number` | `100` |
| `value` | value | `number` | `0` |
| `showOutput` | show-output | `boolean` | `false` |
| `label` | label | `string` | — |

**Parts:** `bar`

**CSS properties:** `--dj-progress-height` (default `8px`; Thickness of the progress bar.)


### `<dj-loading-indicator>` · `@dojo-ng/loading-indicator`

A linear bar or circular spinner. `active` (default true) toggles visibility while preserving layout. Exposes role="progressbar".

| Property | Attribute | Type | Default |
|---|---|---|---|
| `active` | active ↻ | `boolean` | `true` |
| `type` | type ↻ | `LoadingType` | `"linear"` |
| `label` | label | `string` | — |

**Parts:** `base`

**CSS properties:** `--dj-loading-linear-height` (default `4px`; Thickness of the linear (bar) indicator.)


### `<dj-skeleton>` · `@dojo-ng/skeleton`

A loading placeholder that stands in for content while it loads.

#### Size and shape

- Style the host with CSS; there are no shape properties. It is `display: block`, `1em` high by default, with the theme's border radius.
- For a line of text, give it a short height and a width. For an avatar, make it square and add `border-radius: 50%`.
- `effect="sheen"` (the default) shows a moving sheen; `effect="none"` shows a still surface.

#### Accessibility

- The skeleton is always `aria-hidden="true"`, because it is decoration.
- Mark the region that is loading with `aria-busy="true"` until the real content arrives. Screen readers then announce the loading state once for the region, not once per placeholder.
- Under `prefers-reduced-motion`, the sheen does not move, whatever `effect` says.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `effect` | effect ↻ | `SkeletonEffect` | `"sheen"` |

**Parts:** `base` (the placeholder surface)


### `<dj-global-event>` · `@dojo-ng/global-event`

Non-visual; attaches listeners to window/document for its lifetime. Set `windowListeners` / `documentListeners` (maps of event name → handler) as properties.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `windowListeners` | — | `Listeners` | `{}` |
| `documentListeners` | — | `Listeners` | `{}` |


## Animation


### `<dj-transition>` · `@dojo-ng/transition`

Runs an enter or leave effect when `show` changes.

The component defines no effects itself. It sets a `state` attribute on the host, and your page CSS attaches the animation to it.

#### States

- `state` moves through `entering`, `entered`, `leaving`, and `left`.
- Attach the enter effect to `dj-transition[state="entering"]` and the leave effect to `dj-transition[state="leaving"]`.
- The content stays visible through the leave effect, then is hidden with `display: none` at `state="left"`.

#### Effects

- An enter effect must be a `@keyframes` animation.
- A leave effect can be an animation or a CSS transition.
- If `show` changes again during an effect, that effect stops cleanly and its event does not fire.

#### Not built

- Enter effects made with CSS transitions.

Need one of these? Make a request on [Discord](https://discord.gg/nReZF9QrjS) or add an issue (work item) on [Heptapod](https://foss.heptapod.net/dojo-ng/components/-/issues).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `show` | show ↻ | `boolean` | `false` |
| `appear` | appear ↻ | `boolean` | `false` |
| `state` | state ↻ | `"entering" \| "entered" \| "leaving" \| "left"` | — |

**Slots:** default

**Events:** `dj-after-enter`, `dj-after-leave`


### `<dj-transition-group>` · `@dojo-ng/transition-group`

Staggers the `show` of its `dj-transition` children.

The effects live on the children. The group only sets each child's `show`, with a delay.

#### How it works

- When the group's `show` changes, it sets each child's `show` in DOM order. Child `i` starts after `i * stagger` milliseconds, for both enter and leave.
- When every child has finished, the group emits one `dj-after-enter` or `dj-after-leave`.
- Slotted elements that are not `dj-transition` are ignored.

#### Not built

- List-move (FLIP) animation.
- Forwarding `appear` to the children. Set `appear` on each child instead.

Need one of these? Make a request on [Discord](https://discord.gg/nReZF9QrjS) or add an issue (work item) on [Heptapod](https://foss.heptapod.net/dojo-ng/components/-/issues).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `show` | show ↻ | `boolean` | `false` |
| `stagger` | stagger | `number` | `0` |

**Slots:** default


## Media


### `<dj-audio>` · `@dojo-ng/audio`

A themed audio player.

It wraps the native `HTMLAudioElement`, hidden in the shadow root, with Dojo NG controls: a play/pause button, a seek slider, and a readout of the current and total time. It needs no third-party player.

#### Accessibility

- Give the player a `label`. It becomes the accessible name.
- Keyboard support comes from the button and the slider.

#### Playback state

- The play/pause button follows the media's real `play` and `pause` events, not the click. It stays correct when you control playback through `media()`.
- The seek slider's maximum comes from the media duration, and its value follows playback.

#### Events and analytics

- `dj-time` fires at most once per second.
- Put analytics, xAPI statements, and saved resume positions in your own event listeners, not in the component.
- `media()` returns the raw audio element for advanced use. Code that uses it is not supported.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `src` | src | `string` | — |
| `label` | label | `string` | — |
| `preload` | preload | `string` | `"metadata"` |

**Parts:** `bar` (the control row), `play` (the play/pause button), `seek` (the slider), `time`

**Events:** `dj-play`, `dj-pause`, `dj-ended`, `dj-time`

**Methods:** `play()` (Start playback.), `pause()` (Pause playback.), `media(): HTMLAudioElement | null` (The underlying `HTMLAudioElement`. Advanced escape hatch; no support implied.)


### `<dj-video>` · `@dojo-ng/video`

A themed video player built on video.js.

video.js (version 8, which includes HLS support) plays the video and draws its own control bar. The component handles setup, theming, and events.

#### Before you use it

Load two things at the document level, because the component does not bundle them:

- The video.js stylesheet, with a `<link>` in the page head.
- video.js itself, resolved by your bundler or an import map.

#### Changing properties

- `src`, `sources`, and `poster` update the playing video.
- `muted`, `autoplay`, `loop`, `tracks`, and `label` recreate the player.

#### Events and methods

- `dj-play`, `dj-pause`, and `dj-ended` follow playback. `dj-time` reports `{ current, duration }` at most once per second.
- Use these events for analytics, xAPI statements, or saving the playback position.
- `play()` and `pause()` control playback. `player()` returns the video.js instance itself, for advanced use; the component does not support what you do with it.

#### Light DOM

- The player renders in the light DOM, because video.js adds its own DOM and styles, and its fullscreen and track menus do not work well inside a shadow root.

#### Not built

- Custom video controls. The video.js control bar is used as it is.

Need one of these? Make a request on [Discord](https://discord.gg/nReZF9QrjS) or add an issue (work item) on [Heptapod](https://foss.heptapod.net/dojo-ng/components/-/issues).

| Property | Attribute | Type | Default |
|---|---|---|---|
| `sources` | — | `VideoJsSource[]` | — |
| `src` | src | `string` | — |
| `poster` | poster | `string` | — |
| `muted` | muted | `boolean` | `false` |
| `autoplay` | autoplay | `boolean` | `false` |
| `loop` | loop | `boolean` | `false` |
| `tracks` | — | `unknown[]` | — |
| `label` | label | `string` | — |

**Events:** `dj-play`, `dj-pause`, `dj-ended`, `dj-time`

**Methods:** `play()` (Start playback.), `pause()` (Pause playback.), `player(): VideoJsPlayer | null` (The underlying video.js player instance. Advanced escape hatch; no support implied.)


## Utilities and infrastructure

Not custom elements (except `<dj-theme>`); these support theming and app-level state.

- **`@dojo-ng/dojo-element`** — `DojoElement`, the Lit base class every component extends (typed `emit()`, idempotent `define()`, auto-registered `dependencies`); plus the `DojoFormControl` interface and shared `baseStyles`.
- **`@dojo-ng/theme`** — `theme.css` (the `--dj-*` token layers, light/dark/OS) and `<dj-theme theme="light|dark|auto">` for scoped theming.
- **`@dojo-ng/store`** — `createStore` (Zustand vanilla) and `StoreController`, a Lit reactive controller that re-renders a host on a selected store slice.
- **`@dojo-ng/context`** — the typed context-key registry (`storeContext`, `localeContext`) plus the `@lit/context` provider/consumer primitives.