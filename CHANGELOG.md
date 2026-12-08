# Change Log

## [2.5.0] - 2026-11-17

- [#445](https://github.com/estruyf/vscode-demo-time/issues/445): Added drawing on slides. Turn it on with the **Toggle drawing** button of the slide controls or press `D` in the slide preview, and mark up the slide with a pen or highlighter in six colors, an eraser and **Clear drawings**. It works with a mouse, a pen and touch. The drawings stay on their slide when you come back to it, are removed when presentation mode turns on or off, don't count as click steps and are not part of the PDF export. Press `Escape` to stop drawing
- [#426](https://github.com/estruyf/vscode-demo-time/issues/426): Added the `src` front matter property to include the slides of another markdown file, like an "about me" or "thank you" slide that you use in every talk. The slide is replaced by all slides of the file, with a path relative to the slide file, or to the workspace folder when it starts with `/`. The included slides keep their own front matter, the `theme` and `customTheme` of the including file win, and the other properties next to `src`, like `hide: true`, apply to every included slide. Slide numbers, `{{totalSlides}}`, the `slide` property of the `openSlide` move, the slide navigator and thumbnails, the next slide preview and the PDF export count the included slides, and the slide preview loads them again when you save an included file. Included slides have a link icon in the slide thumbnails. A missing file and files that include each other show an error on the slide and in the **Problems** panel, and the included files are checked like other slide files, also outside the `.demo` folder
- [#452](https://github.com/estruyf/vscode-demo-time/issues/452): Fix the line highlights (` ```ts {1-3} `), `title`, `caption` and `showLineNumbers` options of code blocks on slides having no effect, and added styles for them to all themes. Added the Shiki notations `// [!code ++]`, `// [!code --]`, `// [!code focus]`, `// [!code highlight]`, `// [!code error]`, `// [!code warning]`, `// [!code info]` and `// [!code word:name]`. A code block with a title shows as one box, with a border in the color of the title around the code. Themes can change the colors with the `--demotime-code-*` CSS variables. The slide preview, PDF export and next slide preview use the same code block options, and code blocks on slides with a custom layout are now highlighted in the preview too
- [#422](https://github.com/estruyf/vscode-demo-time/issues/422): Added line steps to code blocks on slides: ` ```ts {1-2|4-6|all} ` highlights the next range on every click and dims the other lines. The steps are click steps, so they work with the arrow keys, presenter clickers, the remote control and auto-advance, and `clicks=2` starts them on a later click. The PDF export shows the last step
- [#439](https://github.com/estruyf/vscode-demo-time/issues/439): Added the `file` option to code blocks on slides, to show the code of a workspace file: ` ```ts file="src/app.ts" `, with `#L10-24` for a line range or `#region=setup` for the code between `#region setup` and `#endregion` comments. The slide preview updates when you save the file, and a file, line range or region that doesn't exist shows an error on the slide and in the **Problems** panel
- [#460](https://github.com/estruyf/vscode-demo-time/issues/460): Added scene checkpoints. With the `demoTime.sceneCheckpoints` setting or the `sceneCheckpoints` property of an act, Demo Time snapshots the workspace files when a scene starts. Going back to a scene restores its files before it runs again, `Demo Time: Reset` restores the files as they were before the first scene, and the `Demo Time: Reset to scene...` command restores and reruns a scene of your choice. The checkpoints live in a separate git repository, so your own repository is never changed. When `demoTime.previousEnabled` isn't set, going back is allowed while scene checkpoints are on
- [#441](https://github.com/estruyf/vscode-demo-time/issues/441): Added animated code changes to slides: put a code block for every step in a ` ````md magic-move ` block, and every click moves to the next code block. The code that stays moves to its new place, new code fades in and removed code fades out, in the colors of your VS Code theme. The steps are click steps, so they work with the arrow keys, presenter clickers, the remote control and auto-advance. The block supports the `title`, `caption`, `showLineNumbers`, `clicks` and `duration` options, the PDF export and slide thumbnails show the last step, and with reduced motion the code changes without an animation
- Allow the arrow keys, `PageDown` and `PageUp` to move to the next and previous slide in the slide preview outside presentation mode, like the **Next** and **Previous** buttons of the slide controls. Before, they only stepped through the click steps of the slide
- Open the slide preview next to the markdown file when you use the `Demo Time: Open slide preview` command or the open preview action in the editor title bar, instead of on top of it. The focus stays in the editor
- Fix clicking a slide in the overview opening the slide before it in the slide preview
- Fix the next slide preview of the presenter view showing an old version of the slide after you changed it
- Fix `{{crntSlideIdx}}` and the progress bar numbering the slides in another order than the act files when you have more than one act file, so the same slide could get a different number after a file changed
- Ignore next, previous and running another scene while the moves of a scene still run, so a quick second press can't start a scene next to it
- Added the time to every line in the **Demo Time** output channel
- Fix the `copy`, `move` and `rename` moves not waiting for the file operation, so the next move could start before the file was there
- Fix going back to the previous scene opening its slides on the first slide instead of the last one, when your slides are split over multiple files
- [#470](https://github.com/estruyf/vscode-demo-time/issues/470): Fix the PDF export ignoring the `demoTime.customTheme` setting and the `customTheme` front matter property, because the built-in theme overruled them. A custom theme that sets its font on `:root` now keeps that font in the PDF too, and the `@import` and `@font-face` rules of custom themes now load their fonts in the PDF export and slide screenshots
- Fix the remote control showing the previous button and allowing `/api/previous` when the `demoTime.previousEnabled` setting is off
- Added the **Show slide contents** item to the right-click menu of the slide preview, which opens the markdown of the slide in the editor with the cursor on the slide
- Added **Change layout**, **Hide slide while presenting** / **Show slide while presenting**, **Insert slide after**, **Duplicate slide** and **Delete slide** to the right-click menu of the slide preview when you are not presenting. They update the markdown file of the slide and save it
- Added slide thumbnails to the slide preview when you are not presenting and the file has more than one slide. They show the slides of the file in order: click a thumbnail to open the slide, and drag it, or press `Alt+Up` / `Alt+Down`, to change the order of the slides. Right-click a thumbnail for the slide actions, which now include **Move slide up** and **Move slide down**. Drag the right edge of the pane to change its width, or double-click it to go back to the default width. Turn them on or off with the **Toggle slide thumbnails** button of the slide controls or the `demoTime.slidePreviewThumbnails` setting
- Added a speaker notes pane below the slide preview when you are not presenting, like the notes pane in PowerPoint. Type in the pane to add or change the notes of the current slide, which are saved in its `<!-- notes -->` block. Drag the top edge of the pane to change its height, or double-click it to go back to the default height. Turn it on or off with the **Toggle speaker notes** button of the slide controls or the `demoTime.slidePreviewNotes` setting. It replaces the **Add speaker notes** / **Edit speaker notes** item of the **More actions** menu
- Fix the **Authenticate with GitHub** button on the **Pro Features** page staying on `Authenticating...` after a successful sign-in when the sponsor status didn't change or couldn't be verified
- Fix the `showEngageTimePoll` move with `startOnOpen` or `closeOnOpen` pausing the poll in the integrated browser with **Paused due to Notification**. The poll started or stopped message now shows in the status bar instead of a notification
- Added the `pollInPreview` property to the `showEngageTimePoll` move, to show the poll in the Demo Time preview instead of the integrated browser. The integrated browser keeps the keyboard focus, so the next and previous keys, and clickers, only work again after you close the poll. In the preview they keep working, but links in the poll can't be opened and its text can't be copied
- Fix a `::right::` or `::section::` marker in a code block or inline code splitting the slide, which broke the code block and removed the columns when the slide also had a real `::right::` marker. The preview, PDF export and slide screenshots now only use the markers outside code
- Fix the slide controls and the mouse cursor hiding after 5 seconds while the mouse is on the slide controls, also after clicking **Next** or **Previous**. They stay visible while the mouse is on the controls or a menu of the controls is open, and hide 5 seconds after the mouse moves off them
- Moved the **Export slides to PDF** button from the Acts & Scenes view toolbar to its **...** menu, next to **Export play as video**
- Fix the PDF export and slide screenshots losing all their styles when a `<style>` block on a slide contains quotes or a `>` selector, like `content: "✓"`. The fonts and images of a `demoTime.customTheme` or `customTheme` stylesheet that use a relative `url()` now load in the PDF and screenshots too
- Fix images of a custom layout that use `{{metadata.webViewUrl}}` missing in the PDF export and slide screenshots, and an element that is centered with a `transform`, like a QR code card, being split over two pages in the PDF export
- Fix the analytics adding the last slides of the previous scene to the slide timeline of the next scene, when the scenes use different slide files. These slides showed with a time in `ms` and the wrong slide number, also in sessions you recorded before. The analytics also show the right scene number for scenes you went back to or started from the Acts & Scenes view or with `runDemoById`
- Fix the **No Timer** status in the analytics dashboard being unreadable in themes with a bright badge color
- Renamed the **Show demos** and **Close sidebar** actions in the **More actions** menu of the slide controls to **Show scenes** and **Hide scenes**

## [2.4.0] - 2026-10-09

- [#466](https://github.com/estruyf/vscode-demo-time/issues/466): Fix the demo recording not adding an `open` move when you go back to a file you recorded before, or when a file changes in the background, so the replay edits the file on screen instead of in a background tab. Each recorded scene starts with an `open` move
- [#466](https://github.com/estruyf/vscode-demo-time/issues/466): Fix pressing `Escape` at the title prompt of `Demo Time: Stop demo recording` deleting the recording. Demo Time now asks to discard it, and **Keep** uses the suggested title. A title that is already used gets a number in its file name, like `my-demo-2.json`, instead of losing the recording
- [#466](https://github.com/estruyf/vscode-demo-time/issues/466): Fix the recorded `highlight` move including an extra line when the selection ends at the start of a line, and pressing `Escape` at the **New scene** prompt still starting a new scene
- [#466](https://github.com/estruyf/vscode-demo-time/issues/466): Fix auto save splitting the recorded edits into many `applyPatch` and `save` moves. Only manual saves are move boundaries. Files created outside VS Code, like from the terminal, now get a `create` move
- [#466](https://github.com/estruyf/vscode-demo-time/issues/466): Removed the default keyboard shortcuts of the `Mark highlight`, `Split move` and `New scene` recording commands, which conflicted with macOS **Hide Others** and other extensions. Run them from the editor context menu or the command palette. Renamed `Demo Time: Stop recording` to `Demo Time: Stop demo recording`, so the command palette no longer suggests the analytics command first
- [#459](https://github.com/estruyf/vscode-demo-time/issues/459): Added the `Demo Time: Run preflight check` command, which checks all the moves in the play without running them and reports the problems in the **Problems** panel: missing `path`, `contentPath`, `patch` and notes files, `copy`/`move`/`rename` destinations that already exist, patches that don't apply to their snapshot, moves without a property they need or with an unknown `action`, `runDemoById` moves for scene ids that don't exist, `openSlide` moves for a slide number the file doesn't have, `{STATE_...}` and `{SCRIPT_...}` variables that no earlier move sets, and snippet arguments that the `args` don't set. It follows the play in order, so files that an earlier move creates, copies, moves or deletes are taken into account
- [#459](https://github.com/estruyf/vscode-demo-time/issues/459): Each preflight problem in the **Problems** panel links to its scene and move, like `Scene 3 · Move 2`, which opens the act editor with that move selected. The act editor can now open a specific move when it is opened from the extension
- [#459](https://github.com/estruyf/vscode-demo-time/issues/459): The act editor always shows the preflight problems of its act, also before you run the preflight check: the number of errors and warnings in the header, with the list of problems when you click it, an error or warning count on the scenes and moves, and the messages below the field they're about in the move editor, like a `path` that doesn't exist. It checks again while you edit and when files in the workspace change
- [#459](https://github.com/estruyf/vscode-demo-time/issues/459): Added a **Create file** action to preflight problems about a file that doesn't exist, in the act editor and as a quick fix in the **Problems** panel, which creates the file and its folders and opens it
- [#400](https://github.com/estruyf/vscode-demo-time/issues/400): Added the `waitTimeout` property to the `executeTerminalCommand` move, to wait longer than 5 seconds for a long-running command, like a build or a test run, to finish before the next move runs. Thanks to [@88871](https://github.com/88871).
- [#380](https://github.com/estruyf/vscode-demo-time/issues/380): Added the `demoTime.nextSceneButtonText` setting to show a fixed text, like `Next`, on the next scene button in the status bar instead of the title of the next scene, so the button no longer changes width with every scene
- [#418](https://github.com/estruyf/vscode-demo-time/issues/418): Added the `Demo Time: Export play as video` command, which runs the play unattended in a separate VS Code window, records it, and writes an MP4 to `.demo/exports` in 16:9, 1:1 or 9:16, with an optional GIF, SRT captions from the scene titles or notes, chapters, and title and end cards made from the first and last slide
- [#418](https://github.com/estruyf/vscode-demo-time/issues/418): Added the `@demotime/video` CLI (`npx @demotime/video export`) to export a play as a video from a terminal or in CI, without opening VS Code
- [#418](https://github.com/estruyf/vscode-demo-time/issues/418): Added the `Demo Time: Run play unattended for recording` and `Demo Time: Stop unattended run` commands to play the whole play or an act on its own in the current window, for recording with your own tool
- Fix the video export showing the content doesn't fit warning and hidden slides. The video export and `Demo Time: Run play unattended for recording` now run the play in presentation mode, without recording analytics
- Grouped the **...** menu of the Acts & Scenes view: creating (act file, snippets, themes, AI skills), checking (overview, preflight check), export, settings, and help (documentation, Pro features, support)
- [#465](https://github.com/estruyf/vscode-demo-time/issues/465): Faster video export: a slide without a transition, animation, click steps, Mermaid diagram, video or GIF is no longer recorded in real time. The run moves on once the slide has rendered, and the video holds its frame for the slide's time, so the video, chapters and captions look the same as before. Added the **Record slides in real time** option to `Demo Time: Export play as video`, the `--realtime` flag to `@demotime/video`, and the `stretchStaticSlides` run option, to record every slide in real time
- [#465](https://github.com/estruyf/vscode-demo-time/issues/465): Added a step to the `Demo Time: Export play as video` command to choose how long each slide stays on screen: based on its text, as before, or a fixed 3, 5, 8 or a custom number of seconds for every slide. A scene or slide `autoAdvanceAfter` keeps its own time, and the choice is saved as `slideSeconds` in `demoTime.videoExport.options`
- [#418](https://github.com/estruyf/vscode-demo-time/issues/418): Added the `demoTime.videoExport.command`, `demoTime.videoExport.extension` and `demoTime.videoExport.options` settings
- Updated the README and Marketplace GIF with the new promo video
- Added `secondarySideBar` to `demoTime.presentationViewToggles`, and to its defaults, so presentation view also closes the secondary side bar where VS Code shows Chat
- [#419](https://github.com/estruyf/vscode-demo-time/issues/419): Added the Demo Time AI skills `demotime-talk-plan`, `demotime-slides`, `demotime-slide-theme` and `demotime-code-demo`, so GitHub Copilot, Claude Code and other assistants that support `SKILL.md` can plan a talk, create slides and slide themes, and script live coding demos with valid act files. Copilot in VS Code loads them from the extension, and their references are generated from the documentation and the act file JSON schema
- [#419](https://github.com/estruyf/vscode-demo-time/issues/419): Added the `Demo Time: Install or update AI skills` command to install the AI skills for GitHub Copilot, Claude Code or other agents in the project or user skills folders. After an update, Demo Time offers to update the skills that an older version installed
- [#419](https://github.com/estruyf/vscode-demo-time/issues/419): Added a Claude Code plugin marketplace to the repository, to install the AI skills with `/plugin marketplace add estruyf/vscode-demo-time` and `/plugin install presentation-skills@demotime`. Every release has the skills as `demotime-skills.zip`, which the plugin installs and other assistants can copy from
- [#419](https://github.com/estruyf/vscode-demo-time/issues/419): Fix the act file JSON schema validating an act without `version` as a version 3 act, and requiring an `endPlaceholder` for the `positionCursor` action
- [#419](https://github.com/estruyf/vscode-demo-time/issues/419): Fix the slide themes documentation showing a `theme` property on the `openSlide` move, which doesn't exist, and a broken YAML example of the `openSlide` move. The custom layout documentation now describes images, `{{metadata.webViewUrl}}` and the `eq` and `date` helpers
- [#420](https://github.com/estruyf/vscode-demo-time/issues/420): Added front matter diagnostics for slide files in the **Problems** panel: invalid YAML at the line of the error, misspelled properties with a "did you mean" quick fix, properties that Demo Time and your templates don't use, invalid `layout`, `theme`, `transition`, `controlsPosition` and `progress` values, missing `image`, `video`, `svgFile`, `customTheme` and `customLayout` files, invalid Handlebars in a custom layout or an inline `header` or `footer`, and a `---` followed by a `Word: text` line that hides slide content, with a quick fix that adds an empty line
- [#421](https://github.com/estruyf/vscode-demo-time/issues/421): Added speaker notes inside the slide markdown with a `<!-- notes ... -->` block. The block is removed from the slide, and the presenter view, the remote control and the `/api/notes` endpoint show the notes of the current slide, updating on every slide change. Slides without notes fall back to the notes file of the scene
- [#421](https://github.com/estruyf/vscode-demo-time/issues/421): Added the **Add speaker notes** / **Edit speaker notes** action to the **More actions** menu of the slide controls, to write the notes of the current slide from the slide preview
- [#421](https://github.com/estruyf/vscode-demo-time/issues/421): Added the `demoTime.pdfExport.notes` setting to add the speaker notes of the slides to the PDF export, below each slide or on a separate page
- [#424](https://github.com/estruyf/vscode-demo-time/issues/424): Added the `background` and `class` slide front matter properties to change the look of one slide without a custom layout. `background` sets a colour, a gradient, or an image path or URL as the background of the slide, and `class` adds CSS classes to the `.slide__layout` element for a custom theme to style. Both work in the slide preview, the **Go to slide** overview, the PDF export and the presenter view's next-slide preview, apply from the document front matter to every slide that doesn't set its own value, and have completion and hover. The **Problems** panel reports a `background` image that doesn't exist
- [#427](https://github.com/estruyf/vscode-demo-time/issues/427): Added completion and hover for every slide front matter property, including the video and animated SVG properties. Completion suggests the properties the slide doesn't set yet, with the properties of its layout first, and the values of `layout`, `theme`, `transition`, `controlsPosition`, `progress` and the `true`/`false` properties. Hover shows the description, values, default, layouts and how the property applies from the document front matter
- [#427](https://github.com/estruyf/vscode-demo-time/issues/427): Added the slide front matter JSON schema (`https://demotime.show/slide.schema.json`) and the front matter reference in the documentation, both generated from the same property definitions as the completion, hover and diagnostics. The `demotime-slides` AI skill includes the schema to check the front matter it writes
- [#427](https://github.com/estruyf/vscode-demo-time/issues/427): Fix the video layout documentation, which listed `true` as the default of `playsInline` for videos with `controls`
- [#428](https://github.com/estruyf/vscode-demo-time/issues/428): Fix slide files whose document front matter is followed directly by `---` showing the raw YAML as an extra first slide
- [#429](https://github.com/estruyf/vscode-demo-time/issues/429): Fix a slide starting with a `Word:` line (like `Note: remember this`) being read as front matter, which merged it into the previous slide or made it disappear, and fix `---` inside a `~~~` code block splitting the slide
- [#430](https://github.com/estruyf/vscode-demo-time/issues/430): Fix video slides ignoring `autoplay: false`, so a background video no longer always starts playing. `autoPlay` keeps working as an alias
- [#431](https://github.com/estruyf/vscode-demo-time/issues/431): Fix custom layout errors being silent. A missing `customLayout` file or invalid Handlebars in a layout, header or footer template now shows an error with the file path and message on the slide, and logs it to the Demo Time output channel
- [#432](https://github.com/estruyf/vscode-demo-time/issues/432): Fix Mermaid diagrams with double quotes in their code, like `A["Start here"]`, not rendering, and diagrams with a `<` in their code, like a `<br/>` in a label, breaking on the slide or in the PDF export
- [#433](https://github.com/estruyf/vscode-demo-time/issues/433): Fix pressing `Escape` while a slide is zoomed also turning off presentation view. The first `Escape` now only leaves zoom
- [#434](https://github.com/estruyf/vscode-demo-time/issues/434): Fix the presenter view's next-slide preview ignoring the `slide` of the next scene's `openSlide` move, the `/preview` API returning a cached screenshot instead of HTML, and scenes without an `id` sharing each other's cached preview
- [#435](https://github.com/estruyf/vscode-demo-time/issues/435): Fix the presenter view's next-slide card not updating when the next slide has no H1. The card now always refreshes and falls back to the first heading, the `title` front matter or "Slide n"
- [#436](https://github.com/estruyf/vscode-demo-time/issues/436): Fix click steps (`dt-show`, `dt-hide`, `dt-list`) only advancing with the right arrow key or a mouse click. The remote, the API, auto-advance, the **Next** button and `PageDown` now reveal the next step, clicks on the slide controls no longer count as a step, and `PageUp` or the left arrow key goes back one step
- [#436](https://github.com/estruyf/vscode-demo-time/issues/436): Added `PageDown` and `PageUp` keybindings for `Demo Time: Start` and `Demo Time: Previous` in presentation mode, for presenter clickers that send these keys
- [#436](https://github.com/estruyf/vscode-demo-time/issues/436): Added the `clicks` attribute to `dt-list` to set the click on which its first item appears
- [#437](https://github.com/estruyf/vscode-demo-time/issues/437): Fix the PDF export showing `dt-list` lists empty and hiding `dt-show` content. The PDF now shows the final state of each slide: all list items and `dt-show` content, with `dt-hide` content hidden
- [#438](https://github.com/estruyf/vscode-demo-time/issues/438): Fix slide front matter hover and completion only working in the first front matter block of the file. They now work in the document front matter and in the front matter of every slide
- [#440](https://github.com/estruyf/vscode-demo-time/issues/440): Added the `dt-action` slide component to run a scene by its `id` from a slide, like a "Run it" button next to a code sample or an agenda slide where each item jumps to its act. It renders as a button, or as a link with `variant="link"`, styled with the `--demotime-action-*` CSS variables. Clicking it doesn't count as a click step, and in the PDF export and the presenter view's next-slide preview it shows as a static button or link
- [#440](https://github.com/estruyf/vscode-demo-time/issues/440): Added a warning in the **Problems** panel for a `dt-action` in a slide file without an `id`, or with an `id` that no scene in the act files uses
- [#442](https://github.com/estruyf/vscode-demo-time/issues/442): Added a warning for slide content that doesn't fit on the slide. Outside presentation mode, the slide preview shows a **Content doesn't fit the slide** badge with how much it is too tall or too wide, frames the slide, and marks every edge where content is cut off. It also measures every slide of the file in the background to show the slides that don't fit in the **Problems** panel and with a warning icon in the **Go to slide** overview. Content that an animation like `fade-in` is still moving onto the slide counts at its final position
- [#442](https://github.com/estruyf/vscode-demo-time/issues/442): Added the `autoFit` slide front matter property to scale the content of a slide down, to at most 50%, when it doesn't fit. It works in the slide preview, presentation mode, the **Go to slide** overview, the PDF export and the presenter view's next-slide preview, and the quick fix of the overflow warning adds it to the slide. The slide preview shows how much `autoFit` scaled the content down, and the warning tells you when the content doesn't fit even with `autoFit`
- [#442](https://github.com/estruyf/vscode-demo-time/issues/442): Fix the **Go to slide** overview showing the slides with the theme of the current slide instead of their own theme, and counting the click steps of the slides in the overview as click steps of the current slide. The overview now shows the slides with all click steps revealed
- [#443](https://github.com/estruyf/vscode-demo-time/issues/443): Added the sync between the slide preview and the markdown editor. Moving the cursor to another slide shows that slide in the preview, `Demo Time: Open slide preview` opens at the slide under the cursor, and double-clicking a slide moves the cursor to its source. Turn it off with the `demoTime.slidePreviewSync` setting; it never applies in presentation mode
- [#443](https://github.com/estruyf/vscode-demo-time/issues/443): Renamed the **Open slide source** action of the slide controls to **Reveal slide source**, which now puts the cursor on the current slide instead of at the top of the file
- [#444](https://github.com/estruyf/vscode-demo-time/issues/444): Added the `hide` slide front matter property to keep a slide in the file without presenting it. In presentation mode, hidden slides are skipped by next/previous, auto-advance and the presenter view's next-slide preview, and `{{crntSlideIdx}}` and `{{totalSlides}}` don't count them. The **Go to slide** overview shows them dimmed so you can still open one, and outside presentation mode the preview marks them with a dashed frame and a **Hidden slide** bar above the slide
- [#444](https://github.com/estruyf/vscode-demo-time/issues/444): Added the **Hide slide while presenting** / **Show slide while presenting** action to the **More actions** menu of the slide controls, which adds or removes `hide: true` in the front matter of the current slide
- [#444](https://github.com/estruyf/vscode-demo-time/issues/444): Added the `demoTime.pdfExport.includeHiddenSlides` setting. The PDF export leaves hidden slides out by default
- [#447](https://github.com/estruyf/vscode-demo-time/issues/447): Added the `{{slideTitle}}`, `{{sceneTitle}}`, `{{actTitle}}`, `{{presentationTitle}}` and `{{date}}` placeholders to slide header and footer templates. `{{date "d MMM yyyy"}}` formats the `date` front matter property, or today's date when there isn't one. The placeholders also work in the PDF export and the presenter view's next-slide preview
- [#447](https://github.com/estruyf/vscode-demo-time/issues/447): Added the `demoTime.slideProgressBar` setting and the `progress` slide front matter property to show a thin progress bar at the top or bottom of the slides, styled per theme with the `--demotime-progress-color`, `--demotime-progress-background` and `--demotime-progress-height` CSS variables
- [#447](https://github.com/estruyf/vscode-demo-time/issues/447): Added the `demoTime.presentationTitle` setting for the `{{presentationTitle}}` placeholder, which falls back to the name of the workspace folder
- [#447](https://github.com/estruyf/vscode-demo-time/issues/447): Fix `{{crntSlideIdx}}` and `{{totalSlides}}` staying empty in a slide's own `header` or `footer` front matter in the slide preview, and always showing `1` in the presenter view's next-slide preview
- [#451](https://github.com/estruyf/vscode-demo-time/issues/451): Added reduced motion for slides. When it is on, slide transitions become a short crossfade, `fade-in`, `text-typewriter` and `text-highlight` show their end state, animated SVG slides show the finished diagram like `skipAnimation`, and zooming into a slide and the laser pointer no longer animate. It follows the `workbench.reduceMotion` setting of VS Code, which follows your OS by default. The **Go to slide** overview and the PDF export always show `fade-in`, `text-typewriter` and `text-highlight` in their end state
- [#451](https://github.com/estruyf/vscode-demo-time/issues/451): Added the `demoTime.slideReducedMotion` setting (`auto`, `on`, `off`) to turn reduced motion on or off for the slides regardless of VS Code and your OS. The slide preview sets a `data-reduced-motion` attribute on its `<html>` element so custom themes and web components can follow it too
- [#453](https://github.com/estruyf/vscode-demo-time/issues/453): Fix `transformMarkdown` running `remarkPlugins` after `remark-rehype`, so remark plugins that change the markdown tree now see its nodes
- [#455](https://github.com/estruyf/vscode-demo-time/issues/455): Fix the slides documentation listing only some of the built-in themes, and describe which document front matter properties the other slides in the file inherit
- [#463](https://github.com/estruyf/vscode-demo-time/issues/463): Added a new layout to the `Demo Time: Settings` view: the settings are grouped in categories with a navigation list, a search box (`Cmd+F` / `Ctrl+F`), a **Modified only** filter, markers for modified and unsaved settings, and a **Reset to default** link per setting. A setting reset to its default is removed from the workspace settings
- [#463](https://github.com/estruyf/vscode-demo-time/issues/463): Added the settings that were missing from the `Demo Time: Settings` view: `demoTime.presentationViewToggles`, `demoTime.zoom`, `demoTime.terminalCommandBoundaryDelay`, `demoTime.hideEditorActions`, `demoTime.debug`, `demoTime.remote.showScreenshot`, `demoTime.remote.showNotes`, `demoTime.analytics.enabled`, `demoTime.recording.captureSaves`, `demoTime.pdfExport.notes`, `demoTime.pdfExport.includeHiddenSlides`, `demoTime.redaction.customPatterns`, `demoTime.videoExport.command` and `demoTime.videoExport.extension`. The video export settings are saved in the user settings, as Demo Time only reads them from there
- [#463](https://github.com/estruyf/vscode-demo-time/issues/463): Added a color control for `demoTime.highlightBorderColor` and `demoTime.highlightBackground` in the settings view, to pick a VS Code theme color (`var(--vscode-...)`), a custom color with opacity, or no color (`transparent`), with a preview of the highlight in the colors of the current theme
- [#463](https://github.com/estruyf/vscode-demo-time/issues/463): Fix the `demoTime.zoom` setting being ignored by the `zoomIn` and `zoomOut` moves, which always zoomed one step
- [#463](https://github.com/estruyf/vscode-demo-time/issues/463): Fix the descriptions of `demoTime.slideHeaderTemplate` and `demoTime.slideFooterTemplate`, which take the path to an HTML file and not the HTML itself, and the documented default of `demoTime.highlightOpacity`
- Fix the PDF export writing the slide theme to a `date-theme` attribute instead of `data-theme`, so themes that target `[data-theme]` now also apply in the PDF

## [2.3.1] - 2026-09-03

- Scene titles can now be renamed inline in the act editor by double-clicking the title, without having to open the scene details
- Fix the act editor's scene panel not taking the full available height, which cut off the action list when opening the action dropdown of a move
- Added support for saving the settings editor with `cmd+s` (macOS) or `ctrl+s` (Windows/Linux)

## [2.3.0] - 2026-08-20

- Act editor is now responsive so it stays usable in a narrow side panel, with a "Configure Scene" jump button on smaller layouts to scroll straight to the scene configuration
- [#295](https://github.com/estruyf/vscode-demo-time/issues/295): Added the `insertTypingSpeedRandomness` setting and action property to add a semi-random variation to the character-by-character typing speed so it feels more human and less robotic
- [#412](https://github.com/estruyf/vscode-demo-time/issues/412): Added the ability to record a demo flow (create file, open file, append text, highlight text, etc.)
- [#413](https://github.com/estruyf/vscode-demo-time/issues/413): Added the ability to move one or more moves to an existing or new scene from the act editor (select moves, then use "Move to scene…"), preserving their order

## [2.2.0] - 2026-06-18

- Added `waitForMessage` property to the `executeScript` action to wait until the script outputs a specific string before advancing to the next step, instead of waiting for the process to exit
- Added `showProgress` property to the `executeScript` action to control whether the progress notification is shown while the script is executing (default: `true`)
- Fix preview taking focus when saving a markdown file and only update the preview when editing the current slide
- Custom themes are now loaded from the workspace URL instead of retrieving the file contents
- Fix slide content not updating when navigating between slides that share the same custom layout template
- Add QR preview support with `showQR`, `hideQR`, and `closePreview` actions
- Add `qrLayout` option to `showQR` with constrained `left`/`right` layout choices
- [#210](https://github.com/estruyf/vscode-demo-time/issues/210): Add a Snippets Gallery webview to browse and download community snippets directly into `.demo/snippets`, including downloaded-state indicators and a gallery snippet schema at `docs/public/gallery/snippet.schema.json`
- [#394](https://github.com/estruyf/vscode-demo-time/issues/394): Allow relative paths for `openWebsite` when opening content in the VS Code browser and expose workspace path variables
- [#397](https://github.com/estruyf/vscode-demo-time/issues/397): Enable running scenes and moves from source file
- [#398](https://github.com/estruyf/vscode-demo-time/issues/398): Add slide navigator in the preview webview when using a slide group
- [#401](https://github.com/estruyf/vscode-demo-time/issues/401): Add a new `center` slide layout that centers all content both vertically and horizontally
- [#402](https://github.com/estruyf/vscode-demo-time/issues/402): Added an auto-proceed mode for acts to automatically advance to the next move after a specified delay, with the ability to loop back to the beginning of the act when reaching the end
- [#407](https://github.com/estruyf/vscode-demo-time/issues/407): Added `pollDarkTheme` and `pollControls` properties to the `showEngageTimePoll` action to control the poll embed's theme and controls visibility
- [#408](https://github.com/estruyf/vscode-demo-time/pull/408): Added a theme builder to create and customize slide themes visually (beta)
- [#409](https://github.com/estruyf/vscode-demo-time/issues/409): Slide controls redesign to have a more compact layout

## [2.1.1] - 2026-04-16

- Fix on next and previous slide controls

## [2.1.0] - 2026-04-02

- [#360](https://github.com/estruyf/vscode-demo-time/issues/360): Added `hideDesktopIcons` and `showDesktopIcons` actions to control the visibility of desktop icons during a demo
- [#368](https://github.com/estruyf/vscode-demo-time/issues/368): Added new slide type called `animated` to displays an SVG file and progressively draws its paths and shapes using a stroke animation effect
- [#376](https://github.com/estruyf/vscode-demo-time/issues/376): Have the ability to enlarge notes in the presenter view for better readability during demos/presentations
- [#381](https://github.com/estruyf/vscode-demo-time/issues/381): Add redaction mode for masking sensitive values during demos
- [#388](https://github.com/estruyf/vscode-demo-time/issues/388): Fix terminal command character bleed in sequential executeTerminalCommand calls
- [#389](https://github.com/estruyf/vscode-demo-time/issues/389): Support the integrated Visual Studio Code browser

## [2.0.0] - 2026-02-09

- [#257](https://github.com/estruyf/vscode-demo-time/issues/257): Have a new
  `demoTime.presentationViewToggles` setting to control the UI areas that get
  hidden when toggling presentation view
- [#322](https://github.com/estruyf/vscode-demo-time/issues/322): Added support
  for YAML snippets - snippets can now be created in both JSON and YAML formats
  (`.json`, `.jsonc`, `.yaml`, `.yml`)
- [#327](https://github.com/estruyf/vscode-demo-time/issues/327): Added the new
  terminology - Play, Act, Scene, and Move - to replace the previous Demo, Step,
  and Action terminology
- [#339](https://github.com/estruyf/vscode-demo-time/issues/339): Prevent
  unnecessary zoom when consecutive highlights are performed
- [#340](https://github.com/estruyf/vscode-demo-time/issues/340): Fix an issue
  with the `path` label for the `executeScript` action in the step editor
- [#341](https://github.com/estruyf/vscode-demo-time/issues/341): Added the
  `args` property to the `executeScript` action to allow passing command-line
  arguments to the script being executed
- [#343](https://github.com/estruyf/vscode-demo-time/issues/343): added the zoom
  actions: `zoomIn`, `zoomOut`, and `zoomReset` to control the editor zoom level
  during your demo
- [#345](https://github.com/estruyf/vscode-demo-time/issues/345): Allow
  `showEngageTimePoll` to close the poll on show via `closeOnOpen`, mutually
  exclusive with `startOnOpen`
- [#348](https://github.com/estruyf/vscode-demo-time/issues/348): Added the
  analytics PRO feature
- [#361](https://github.com/estruyf/vscode-demo-time/issues/361): Video control
  support in slides
- [#362](https://github.com/estruyf/vscode-demo-time/issues/362): Ignore next
  click when the editor is still in typing mode
- [#363](https://github.com/estruyf/vscode-demo-time/issues/363): Fixed video
  control support in custom slide layouts
- [#365](https://github.com/estruyf/vscode-demo-time/issues/365): New
  `focusTerminal` action to focus the terminal view in VS Code
- [#366](https://github.com/estruyf/vscode-demo-time/issues/366): Added the
  `sendKeybinding` action to send keybindings to the focused terminal
- [#371](https://github.com/estruyf/vscode-demo-time/issues/371): Fix demo count
  on the overview page
- [#373](https://github.com/estruyf/vscode-demo-time/issues/373): Added the
  `pixels` theme to the slide themes
- [#382](https://github.com/estruyf/vscode-demo-time/issues/382): Enable
  per-step blur and opacity overrides for individual highlight actions via
  `highlightBlur` and `highlightOpacity` properties
- [#383](https://github.com/estruyf/vscode-demo-time/issues/383): Added the
  `enableZenMode` and `disableZenMode` actions to control Zen Mode during Scenes

## [1.12.0] - 2025-12-16

- **BREAKING**: Changed project license from MIT to Apache License 2.0. See
  [LICENSE](./LICENSE) for details.
- [#302](https://github.com/estruyf/vscode-demo-time/issues/302): Added a new
  `selection` action to select text in the editor based on start and end
  placeholders or line and character positioning
- [#305](https://github.com/estruyf/vscode-demo-time/issues/305): Fix Windows
  file parsing
- [#308](https://github.com/estruyf/vscode-demo-time/issues/308): Fixed sticky
  header issue in StepEditor component
- [#309](https://github.com/estruyf/vscode-demo-time/issues/309): Updated
  `InsertTypingModePicker` component to correctly fetch and display the current
  typing mode setting
- [#310](https://github.com/estruyf/vscode-demo-time/issues/310): Fixed issue
  where `InsertTypingModePicker` did not highlight on single line selection
- [#311](https://github.com/estruyf/vscode-demo-time/issues/311): Added support
  for next and previous commands in the shell with the
  `terminal.integrated.commandsToSkipShell` setting
- [#315](https://github.com/estruyf/vscode-demo-time/issues/315): Dark mode
  fixes on the config and overview editor
- [#318](https://github.com/estruyf/vscode-demo-time/issues/318): Added the
  `cancelCopilotChat` action to cancel the current Copilot chat request
- [#319](https://github.com/estruyf/vscode-demo-time/issues/319): Added preview
  next slide support on the presenter view
- [#321](https://github.com/estruyf/vscode-demo-time/issues/321): Fix the file
  formatting when moving steps in the act file
- [#326](https://github.com/estruyf/vscode-demo-time/issues/326): Move the Demo
  Time to the activity bar
- [#330](https://github.com/estruyf/vscode-demo-time/issues/330): Added new
  `copyFromSelection` action to copy text from the current selection in the
  editor

## [1.11.0] - 2025-11-04

- [#262](https://github.com/estruyf/vscode-demo-time/issues/262): Added a recent
  files dropdown to the path input component in the act editor
- [#265](https://github.com/estruyf/vscode-demo-time/issues/265): Verify the
  demo IDs when in source mode so that there are no duplicate IDs across
  multiple files in the workspace
- [#266](https://github.com/estruyf/vscode-demo-time/issues/266): Added a
  `generate demo id` button to (re)generate a unique id for the demo
- [#267](https://github.com/estruyf/vscode-demo-time/issues/267): Clean up
  unrelated properties after selecting a new action
- [#269](https://github.com/estruyf/vscode-demo-time/issues/269): Added a new
  `video` slide layout to allow video as slide background
- [#270](https://github.com/estruyf/vscode-demo-time/issues/270): Added the
  `startOnOpen` property to the `showEngageTimePoll` action to automatically
  start the poll when it is shown
- [#271](https://github.com/estruyf/vscode-demo-time/issues/271): Add new
  `/api/previous` API endpoint for PWA integration
- [#273](https://github.com/estruyf/vscode-demo-time/issues/273): Added the new
  `/api/notes` API endpoint to retrieve the notes of the current slide
- [#274](https://github.com/estruyf/vscode-demo-time/issues/274): Added support
  for `shellIntegration` by VS Code terminals
- [#280](https://github.com/estruyf/vscode-demo-time/issues/280): Added new
  `/api/screenshot` API endpoint to retrieve a screenshot of the next slide
- [#282](https://github.com/estruyf/vscode-demo-time/issues/282): Updated the
  GitHub Copilot chat actions to use the new commands
- [#283](https://github.com/estruyf/vscode-demo-time/issues/283): Added a new
  `customCopilotChat` action to allow users to start a chat in a specific mode
- [#284](https://github.com/estruyf/vscode-demo-time/issues/284): Added clock
  information to the `/api/demos` endpoint
- [#285](https://github.com/estruyf/vscode-demo-time/issues/285): Render the
  next screenshot in the PWA remote control view
- [#287](https://github.com/estruyf/vscode-demo-time/issues/287): Added the
  `/api/zoom-in` and `/api/zoom-out` API endpoints to control the font size in
  the editor
- [#288](https://github.com/estruyf/vscode-demo-time/issues/288): Added the
  `sendEngageTimeMessage` action to send messages to EngageTime timeline
- [#289](https://github.com/estruyf/vscode-demo-time/issues/289): Added support
  for `code-insiders` when using the `bringToFront` argument
- [#291](https://github.com/estruyf/vscode-demo-time/issues/291): Added VS Code
  Command Picker to select commands when using the `executeVSCodeCommand` action
- [#292](https://github.com/estruyf/vscode-demo-time/issues/292): Dark mode
  fixes for the act editor
- [#293](https://github.com/estruyf/vscode-demo-time/issues/293): Add the
  command name to step when using the `executeVSCodeCommand` action
- [#294](https://github.com/estruyf/vscode-demo-time/issues/294): When adding a
  new action, the action dropdown will now be focused automatically

## [1.10.0] - 2025-10-01

- [#201](https://github.com/estruyf/vscode-demo-time/issues/201): Project is
  moved to a new monorepo structure with Nx
- [#227](https://github.com/estruyf/vscode-demo-time/issues/227): Open a slide
  at a specific location
- [#229](https://github.com/estruyf/vscode-demo-time/issues/229): Integration
  with [EngageTime](https://engagetime.live)
- [#234](https://github.com/estruyf/vscode-demo-time/issues/234): Fix for
  negative values in the insert typing speed and improved the labels
- [#235](https://github.com/estruyf/vscode-demo-time/issues/235): Added the
  `pause` action to pause the demo and wait until the `Demo Time: Continue Demo`
  command is triggered
- [#236](https://github.com/estruyf/vscode-demo-time/issues/236): Visual
  improvements for the Act Editor
- [#239](https://github.com/estruyf/vscode-demo-time/issues/239): New overview
  dashboard which can be opened by using the `Demo Time: Overview` command
- [#240](https://github.com/estruyf/vscode-demo-time/issues/240): Every GitHub
  Copilot chat action now opens the chat view by default
- [#242](https://github.com/estruyf/vscode-demo-time/issues/242): Fix the
  content path in the `Demo Time: Create patch for current file` command
  execution
- [#244](https://github.com/estruyf/vscode-demo-time/issues/244): Moved the
  EngageTime session ID to the act file level
- [#245](https://github.com/estruyf/vscode-demo-time/issues/245): Fix right
  panel height
- [#246](https://github.com/estruyf/vscode-demo-time/issues/246): Added support
  for relative URLs to images in CSS themes
- [#249](https://github.com/estruyf/vscode-demo-time/issues/249): Fix reveal of
  slides after navigating to another file
- [#253](https://github.com/estruyf/vscode-demo-time/issues/253): Added support
  for other types of keyboard keys: `tab`, `arrowLeft`, `arrowRight`, `arrowUp`,
  `arrowDown`, `escape`, `backspace`, and `delete`
- [#255](https://github.com/estruyf/vscode-demo-time/issues/255): Optimize the
  normalized source path handling in the custom template conversion
- [#256](https://github.com/estruyf/vscode-demo-time/issues/256): Added
  `{{crntSlideIdx}}` and `{{totalSlides}}` variables to the slide header and
  footer templates
- [#260](https://github.com/estruyf/vscode-demo-time/issues/260): Added dark
  mode support for the act editor, settings editor, and overview dashboard
- [#261](https://github.com/estruyf/vscode-demo-time/issues/261): Added a
  message for the PowerPoint addin that it can be shown outside of the visible
  slide container
- [#263](https://github.com/estruyf/vscode-demo-time/issues/263): Show icons in
  the icon picker
- [#264](https://github.com/estruyf/vscode-demo-time/issues/264): New `focusTop`
  property for the `openFile` action to control if the editor should focus on
  the top of the file or not
- [#268](https://github.com/estruyf/vscode-demo-time/issues/268): Fix the
  `openInVSCode` property which was not working as expected
- [#271](https://github.com/estruyf/vscode-demo-time/issues/271): Added the new
  `/api/previous` endpoint to trigger the previous move
- [#272](https://github.com/estruyf/vscode-demo-time/issues/272): Added the Demo
  Time Remote Control PWA to control your presentation from another device

## [1.9.0] - 2025-08-25

- [#219](https://github.com/estruyf/vscode-demo-time/issues/219): Added a GUI
  for editing your act files
- [#220](https://github.com/estruyf/vscode-demo-time/issues/220): Allow to set a
  title for the `waitForInput` action
- [#221](https://github.com/estruyf/vscode-demo-time/issues/221): Added support
  for the `autoAdvanceAfter` property in the slide front matter to automatically
  advance to the next slide or scene
- [#222](https://github.com/estruyf/vscode-demo-time/issues/222): Added the
  ability to disable a scene or move
- [#225](https://github.com/estruyf/vscode-demo-time/issues/225): Added a GUI
  for editing all the settings from Demo Time
- [#226](https://github.com/estruyf/vscode-demo-time/issues/226): New Demo Time
  action `runDemoById` to allow to trigger a scene from another scene

## [1.8.0] - 2025-08-02

- [#199](https://github.com/estruyf/vscode-demo-time/issues/199): Improve
  loading the slides when switching between demo and slides
- [#204](https://github.com/estruyf/vscode-demo-time/issues/204): Added the
  `openTerminal` action to open a the terminal
- [#205](https://github.com/estruyf/vscode-demo-time/issues/205): Added the
  `hacker-typer` typing mode to the `insert`, `replace`, and `patch` actions
- [#207](https://github.com/estruyf/vscode-demo-time/issues/207): Made the
  `message` property optional for the GitHub Copilot chat actions
- [#208](https://github.com/estruyf/vscode-demo-time/issues/208): The JSON
  schema has been refactored to have intellisense per action on which properties
  are required and optional
- [#209](https://github.com/estruyf/vscode-demo-time/issues/209): The `path`
  property is not required anymore for the `unselect` action
- [#211](https://github.com/estruyf/vscode-demo-time/issues/211): Make the
  description property optional on the demo root
- [#212](https://github.com/estruyf/vscode-demo-time/issues/212): Fix encoding
  issue with ampersands in the `dt-list` component
- [#217](https://github.com/estruyf/vscode-demo-time/issues/217): Fix
  highlighting whole line when line number and character positioning is used
- [#218](https://github.com/estruyf/vscode-demo-time/issues/218): Added a new
  `/api/demos` endpoint to retrieve the list of demos in the workspace

## [1.7.1] - 2025-07-10

- [#202](https://github.com/estruyf/vscode-demo-time/issues/202): Fix an issue
  with the demo parsing during add demo step

## [1.7.0] - 2025-07-07

- [#169](https://github.com/estruyf/vscode-demo-time/issues/169): Refocus the
  editor after executing a terminal command
- [#173](https://github.com/estruyf/vscode-demo-time/issues/173): Allow to set
  the timer on the act file level
- [#175](https://github.com/estruyf/vscode-demo-time/issues/175): Add some
  sample demos to the extension initialization to help users get started
- [#176](https://github.com/estruyf/vscode-demo-time/issues/176): Add support
  for GitHub Copilot Chat integration by adding `openChat`, `newChat`,
  `askChat`, `editChat`, `agentChat` and `closeChat` actions
- [#177](https://github.com/estruyf/vscode-demo-time/issues/177): Added the
  `copyToClipboard` action to copy text to the clipboard and it supports both
  text, file content, and variables
- [#180](https://github.com/estruyf/vscode-demo-time/issues/180): Fix path
  parsing for Windows and two-column slides
- [#182](https://github.com/estruyf/vscode-demo-time/issues/182): Improve text
  typing simulation
- [#184](https://github.com/estruyf/vscode-demo-time/issues/184): Allow the user
  to choose if they want to manually run the command or have it run
  automatically (default) by using the `autoExecute` option
- [#185](https://github.com/estruyf/vscode-demo-time/issues/185): Allow the
  `insertTypingMode` and `insertTypingSpeed` options to be used for the
  `executeTerminalCommand` action
- [#186](https://github.com/estruyf/vscode-demo-time/issues/186): Added the
  `typeText` action to simulate typing text in the editor
- [#187](https://github.com/estruyf/vscode-demo-time/issues/187): Added the
  `pasteFromClipboard` action to paste the clipboard content into the editor
- [#188](https://github.com/estruyf/vscode-demo-time/issues/188): Added the
  `pressEnter` action to simulate pressing the Enter key in the editor
- [#189](https://github.com/estruyf/vscode-demo-time/issues/189): Added `YAML`
  act file support with configurable file type by using the
  `demoTime.defaultFileType` setting
- [#193](https://github.com/estruyf/vscode-demo-time/issues/193): Ask the user
  which act file type they want to use when initializing the extension. The user
  can choose between `JSON` and `YAML`.
- [#196](https://github.com/estruyf/vscode-demo-time/issues/196): Added an API
  documentation page that can be viewed within Visual Studio Code or your
  browser.

## [1.6.0] - 2025-06-23

- New slide parser logic to support more complex front matter slide structures
- [#156](https://github.com/estruyf/vscode-demo-time/issues/156): Add preview
  action to hide the mouse cursor and action bar
- [#162](https://github.com/estruyf/vscode-demo-time/issues/162): Added a laser
  pointer action to the slide view
- [#164](https://github.com/estruyf/vscode-demo-time/issues/164): Added a slide
  zoom feature
- [#167](https://github.com/estruyf/vscode-demo-time/issues/167): Added Apple
  Keynote support

### Demo Time PowerPoint Add-in

- Implemented check to see if the slide on which the add-in was configured is
  moved. When it is moved, the add-in will show a message to let the user know
  the settings need to be saved again.

## [1.5.1] - 2025-06-17

- fix: add 'image' to allowed frontmatter properties in SlideParser

## [1.5.0] - 2025-06-16

- [#116](https://github.com/estruyf/vscode-demo-time/issues/116): Added support
  for slide header and footer
- [#130](https://github.com/estruyf/vscode-demo-time/issues/130): Fix slide
  transitions with images
- [#131](https://github.com/estruyf/vscode-demo-time/issues/131): Added the new
  `dt-list` component to show list items on click
  - [#132](https://github.com/estruyf/vscode-demo-time/issues/132): Added longer
    wait after a write file action
- [#133](https://github.com/estruyf/vscode-demo-time/issues/133): Fix
  positioning issue on image layouts
- [#136](https://github.com/estruyf/vscode-demo-time/issues/136): Focus window
  before reading clipboard in browser instances. Thanks to
  [Thomas Kratz](https://github.com/eiswind).
- [#139](https://github.com/estruyf/vscode-demo-time/issues/139): Fix the hide
  status bar item error when it is not initialized. Thanks to
  [Tom Bell](https://github.com/tjbell).
- [#140](https://github.com/estruyf/vscode-demo-time/issues/140): Added the
  ability to search and filter in the Demo Time treeview
- [#152](https://github.com/estruyf/vscode-demo-time/issues/152): Added the
  `openPowerPoint` action to open/focus the Microsoft PowerPoint application

## [1.4.0] - 2025-05-30

- [#97](https://github.com/estruyf/vscode-demo-time/issues/97): Support for
  Markdown slides with multiple slides (slide groups)
  - [#99](https://github.com/estruyf/vscode-demo-time/issues/99): PDF export
    support for multiple slides included
  - [#111](https://github.com/estruyf/vscode-demo-time/issues/111): Fix issue
    with comments in front matter parsing
  - [#115](https://github.com/estruyf/vscode-demo-time/issues/115): Fix the
    slide preview which is empty after saving twice
  - [#117](https://github.com/estruyf/vscode-demo-time/issues/117): Keep the
    current slide index when refreshing slide preview on save
- [#101](https://github.com/estruyf/vscode-demo-time/issues/101): Implementation
  of feedback
  - [#103](https://github.com/estruyf/vscode-demo-time/issues/103): Clear
    highlight the moment you run the next step
  - [#105](https://github.com/estruyf/vscode-demo-time/issues/105): Ability to
    pause the countdown and resume it
  - [#109](https://github.com/estruyf/vscode-demo-time/issues/109): Optimize the
    demo view with a maximum height, scroll current demo step into view, cleaner
    presentation notes view
- [#102](https://github.com/estruyf/vscode-demo-time/issues/102): Start all
  paths from the project folder instead of `.demo` folder by setting the
  `version` property in the act file to `2`
- [#106](https://github.com/estruyf/vscode-demo-time/issues/106): Fix issue
  where file creating is slower than the async/await
- [#110](https://github.com/estruyf/vscode-demo-time/issues/110): Be able to
  change how the next action/step behaviour works with the
  `demoTime.nextActionBehaviour` setting
- [#112](https://github.com/estruyf/vscode-demo-time/issues/112): MCP server for
  Demo Time via [@demotime/mcp](https://www.npmjs.com/package/@demotime/mcp)
- [#113](https://github.com/estruyf/vscode-demo-time/pull/113): Enhancement for
  the end placeholder setting to look after the start placeholder index. Thanks
  to, [Leonardo Montini](https://github.com/Balastrong).
- [#114](https://github.com/estruyf/vscode-demo-time/issues/114): Fix to show
  the correct view step demo. Thanks to
  [Leonardo Montini](https://github.com/Balastrong).
- [#122](https://github.com/estruyf/vscode-demo-time/issues/122): Add table
  support to the slides
- [#124](https://github.com/estruyf/vscode-demo-time/issues/124): Fix content
  for custom layouts

## [1.3.0] - 2025-04-24

- Highlight the current demo step in the tree view and the presenter view
- [#95](https://github.com/estruyf/vscode-demo-time/issues/95): Render the
  speaker notes in the presenter view

## [1.2.0] - 2025-04-17

- [#87](https://github.com/estruyf/vscode-demo-time/issues/87): Added new
  walkthrough for Visual Studio Code
- [#92](https://github.com/estruyf/vscode-demo-time/issues/92): Added new
  `demoTime.customTheme` setting for global custom themes
- [#96](https://github.com/estruyf/vscode-demo-time/issues/96): Correctly
  sorting the act files in the tree view

## [1.1.0] - 2025-04-09

- [#88](https://github.com/estruyf/vscode-demo-time/issues/88): Added new
  animation components which can be used in slides: `fade-in`,
  `text-typewriter`, and `text-highlight`
- [#89](https://github.com/estruyf/vscode-demo-time/issues/89): Added support
  for [Mermaid](https://mermaid.js.org/) diagrams in the slides

## [1.0.1] - 2025-04-06

- [#90](https://github.com/estruyf/vscode-demo-time/issues/90): Highlighting
  whole line fix when position is set to start of the line

## [1.0.0] - 2025-04-03

- [#86](https://github.com/estruyf/vscode-demo-time/issues/86): Version `1.0.0`
  release
- [#85](https://github.com/estruyf/vscode-demo-time/issues/85): Support added
  for importing PowerPoint image slides

## [0.0.91] - 2025-03-31

- Optimized CSS theming in the PDF slides export
- [#83](https://github.com/estruyf/vscode-demo-time/issues/83): Added support
  for custom web components in the PDF slides export

## [0.0.90] - 2025-03-31

- [#83](https://github.com/estruyf/vscode-demo-time/issues/83): Added support
  for custom web components in the slide view

## [0.0.89] - 2025-03-29

- Small title theme fix in `quantum`
- Fix to open slide contents from slide preview

## [0.0.88] - 2025-03-28

- Two new themes: `quantum` and `frost`
- [#77](https://github.com/estruyf/vscode-demo-time/issues/77): Creating
  components to show or hide slide content based on clicks
- [#78](https://github.com/estruyf/vscode-demo-time/issues/78): Created the
  `arrow`, `circle`, and `rectangle` components to highlight areas on the slides
- [#79](https://github.com/estruyf/vscode-demo-time/issues/79): Trigger the
  first demo when turning on the presentation mode
- [#80](https://github.com/estruyf/vscode-demo-time/issues/80): Have an action
  on the slide view to show the mouse position. This can help you place the
  components correctly onto your slides

## [0.0.87] - 2025-03-23

- [#74](https://github.com/estruyf/vscode-demo-time/issues/74): Support for
  custom slide layouts with the `customLayout` property
- [#75](https://github.com/estruyf/vscode-demo-time/issues/75): Provide a
  filename for the PDF export
- [#76](https://github.com/estruyf/vscode-demo-time/issues/76): Added slide
  transition support with the `transition` property

## [0.0.86] - 2025-03-20

- Optimized package size
- [#63](https://github.com/estruyf/vscode-demo-time/issues/63): Added completion
  and hover panel support for the frontmatter of the markdown slides
- [#69](https://github.com/estruyf/vscode-demo-time/issues/69): Added the
  functionality to export the slides to a PDF file
- [#72](https://github.com/estruyf/vscode-demo-time/issues/72): Moved the custom
  theme property from the demo JSON to the slide's frontmatter

## [0.0.85] - 2025-03-18

- [#58](https://github.com/estruyf/vscode-demo-time/issues/58): Support theme
  changes in Shiki codeblocks on slides
- [#67](https://github.com/estruyf/vscode-demo-time/issues/67): Add the open
  slide source action to the slide view
- [#68](https://github.com/estruyf/vscode-demo-time/issues/68): Add the toggle
  action for the presentation mode to the slide view

## [0.0.84] - 2025-03-18

- Fix in dispose check on the presenter webview

## [0.0.83] - 2025-03-18

- [#64](https://github.com/estruyf/vscode-demo-time/issues/64): Slide list
  spacing improvements
- [#65](https://github.com/estruyf/vscode-demo-time/issues/65): When in
  presentation view, you can now exit it via `esc` key
- [#66](https://github.com/estruyf/vscode-demo-time/issues/66): Added record
  status to the status bar when turning on the presentation mode

## [0.0.82] - 2025-03-17

- Split the `presenter` and `preview` webview folder in the `out` folder

## [0.0.81] - 2025-03-10

- [#62](https://github.com/estruyf/vscode-demo-time/issues/62): Fix issue with
  theme retrieval in DevContainer that prevents slides to open

## [0.0.80] - 2025-03-06

- Updated the title
- Updated the description

## [0.0.79] - 2025-02-27

- Added the `unnamed` slide theme
- Added the `monomi` slide theme
- Added theme CSS variables
- [#59](https://github.com/estruyf/vscode-demo-time/issues/59): Added slide
  controls next and previous (if enabled)
- [#60](https://github.com/estruyf/vscode-demo-time/issues/60): Cursor
  visibility on the slide view
- [#61](https://github.com/estruyf/vscode-demo-time/issues/61): Added
  `demo-time.togglePresentationView` command, the `setPresentationView`, and
  `unsetPresentationView` actions

## [0.0.78] - 2025-02-25

- Added missing actions to the actions quick pick selection
- Added action verification script for the GitHub Actions release workflow

## [0.0.77] - 2025-02-25

- Update `template` to `theme` in Markdown slides

## [0.0.76] - 2025-02-24

- Fix for local development of preview-view
- Fix of background image when it is loaded from the local project

## [0.0.75] - 2025-02-24

- [#55](https://github.com/estruyf/vscode-demo-time/issues/55): Added slide
  support with new `openSlide` and `imagePreview` actions

## [0.0.74] - 2025-02-20

- Fix to render the tree view on initialize command
- Fix the view step action
- Added `open` action to the add demo step quick pick selection
- Added the `openWebsite` action to open a website in the browser or Visual
  Studio Code

## [0.0.73] - 2025-02-17

- [#53](https://github.com/estruyf/vscode-demo-time/issues/53): Add step numbers
  to the demo steps

## [0.0.72] - 2025-02-16

- Fix in `closeTerminal` action when no terminal ID is provided
- Fix in property name for `waitForTimeout`
- Add missing actions to the actions quick pick selection

## [0.0.71] - 2025-02-15

- [#50](https://github.com/estruyf/vscode-demo-time/issues/50): Added the
  `Demo Time: Toggle highlight of current line or selection` command to toggle
  the highlight of the current line or selection

## [0.0.70] - 2025-02-14

- Fix in `setSetting` action where the setting was not updated in the workspace
  configuration
- Added actions to the Demo Time panel menu
- [#49](https://github.com/estruyf/vscode-demo-time/issues/49): New command to
  create a new act file
- [#47](https://github.com/estruyf/vscode-demo-time/issues/47): Added the
  `setTheme` and `unsetTheme` actions

## [0.0.69] - 2025-02-12

- [#45](https://github.com/estruyf/vscode-demo-time/issues/45): Ability to
  create a new act file when adding a step or creating a snapshot
- [#45](https://github.com/estruyf/vscode-demo-time/issues/45): Ability to
  create a snapshot of the current file
- [#45](https://github.com/estruyf/vscode-demo-time/issues/45): Ability to
  create a patch file from the current file and a snapshot

## [0.0.68] - 2025-02-10

- Added the open notes action on the presenter view
- Small optimizations to the logo for the status bar, activity bar, and editor
  title

## [0.0.67] - 2025-02-08

- Added the new Demo Time logo

## [0.0.66] - 2025-02-05

- Added a new `demo-time.toggleHighlight` command which allows you to toggle the
  code highlight of the current demo step
- Support for highlighting an area of code by line&character positioning
- Added a `highlightWholeLine` property for the `highlight` action which can be
  used in combination with the start and end placeholders to turn off whole line
  highlighting

## [0.0.65] - 2025-02-04

- [#44](https://github.com/estruyf/vscode-demo-time/issues/44): Fix code
  highlighting when line number + character positioning is used

## [0.0.64] - 2025-02-03

- Fix issue in configuration defaults for JSONC files
- Added names to the status bar items so that it is easier to identify them when
  disabling/enabling them
- Added status bar item to open the demo notes

## [0.0.63] - 2025-01-25

- Update the rocket icon to the Demo Time logo in the status bar
- [#40](https://github.com/estruyf/vscode-demo-time/issues/40): Added the
  `executeScript` action to execute a script in the background and store the
  result in a `SCRIPT_<script ID>` variable

## [0.0.62] - 2025-01-22

- [#40](https://github.com/estruyf/vscode-demo-time/issues/40): Added the
  `setState` action to set a state key/value. Use the state as `STATE_<key>` in
  the demo steps
- [#41](https://github.com/estruyf/vscode-demo-time/issues/41): Added the
  `DT_INPUT` and `DT_CLIPBOARD` variables to get the input and clipboard content
  in the demo steps

## [0.0.61] - 2025-01-15

- Removed highlight left padding

## [0.0.60] - 2025-01-14

- [#37](https://github.com/estruyf/vscode-demo-time/issues/37): Added an URI
  handler for `next` and `runbyid` commands
- [#38](https://github.com/estruyf/vscode-demo-time/issues/38): Automatically
  start the extension when there is a `.demo` folder in the workspace

## [0.0.59] - 2025-01-13

- Refactor in the tree view provider to avoid flickering when updating the demo
  steps

## [0.0.58] - 2025-01-12

- Action grouping in the quick pick selection of the
  `Demo Time: Add new action to demo step` command

## [0.0.57] - 2025-01-11

- [#36](https://github.com/estruyf/vscode-demo-time/issues/36): Added the
  `format` action to format the code in the editor

## [0.0.56] - 2025-01-10

- [#34](https://github.com/estruyf/vscode-demo-time/issues/34): Added the
  ability to have start and end placeholders for text actions like `insert`,
  `replace`, and `delete`
- [#35](https://github.com/estruyf/vscode-demo-time/issues/35): Added the
  `Demo Time: Add new action to demo step` command + editor title action to make
  it easier to add new actions to demo steps

## [0.0.55] - 2025-01-09

- [#31](https://github.com/estruyf/vscode-demo-time/issues/31): Added the
  `terminalId` property to target the terminal to use for the
  `executeTerminalCommand` and `closeTerminal` actions
- [#32](https://github.com/estruyf/vscode-demo-time/issues/32): Added the
  `closeTerminal` action

## [0.0.54] - 2025-01-09

- Added CORS support for the local API

## [0.0.53] - 2025-01-09

- [#29](https://github.com/estruyf/vscode-demo-time/issues/29): Added the local
  API to support external integrations with Demo Time (e.g.,
  [Slidev](https://sli.dev/))

## [0.0.52] - 2025-01-08

- Added the description or label as the tooltip for the demo steps in the panel
- Added the `overwrite` property for the `rename` and `copy` file actions
- [#20](https://github.com/estruyf/vscode-demo-time/issues/20): Added the `copy`
  file action
- [#21](https://github.com/estruyf/vscode-demo-time/issues/21): Added the `move`
  file action

## [0.0.51] - 2025-01-07

- Add open documentation action and link it to the editor title for JSON files

## [0.0.50] - 2025-01-06

- [#23](https://github.com/estruyf/vscode-demo-time/issues/23): Add the ability
  to add notes to demos
- [#24](https://github.com/estruyf/vscode-demo-time/issues/24): Added the
  `close` and `closeAll` actions to close editors
- [#27](https://github.com/estruyf/vscode-demo-time/issues/27): Moved the JSON
  schema to the documentation site

## [0.0.49] - 2024-12-30

- [#22](https://github.com/estruyf/vscode-demo-time/issues/22): Better zoom
  support for the highlight action

## [0.0.48] - 2024-12-29

- Update the README with the new actions

## [0.0.47] - 2024-12-27

- [#16](https://github.com/estruyf/vscode-demo-time/issues/16): added the
  `deleteFile` action
- [#17](https://github.com/estruyf/vscode-demo-time/issues/17): Added the
  `rename` file action
- [#18](https://github.com/estruyf/vscode-demo-time/issues/18): Added the `save`
  and `write` actions to the `Demo Time: Add as demo step` command.

## [0.0.46] - 2024-12-20

- Improved the `position` setting so that you can define
  `<start line>,<start character>` a specific position or
  `<start line>,<start character>:<end line>,<end character>` to select a range
  of code
- Added the `positionCursor` action to set the cursor position in the editor
- Added the `write` action to write a single line of text to the editor
- Added the `save` action to save the current file

## [0.0.45] - 2024-12-19

- Updated documentation URL

## [0.0.44] - 2024-12-18

- Updated the README with link to the new documentation site

## [0.0.43] - 2024-12-13

- [#12](https://github.com/estruyf/vscode-demo-time/issues/12): Added the
  presenter view which you can open with the `Demo Time: Show presenter view`

## [0.0.42] - 2024-12-11

- Fix the before blur and opacity decoration

## [0.0.41] - 2024-12-11

- Fix for blur and opacity when only one line is highlighted
- Fix issue when using the same scene titles in the same act file

## [0.0.40] - 2024-12-11

- [#9](https://github.com/estruyf/vscode-demo-time/issues/9): Added the ability
  to run the previous demo step when in presentation mode by enabling the
  `demoTime.previousEnabled` setting
- [#11](https://github.com/estruyf/vscode-demo-time/issues/11): Included a fix
  to support web
- [#13](https://github.com/estruyf/vscode-demo-time/issues/13): Add the
  extension to the recommended extensions list of the project on initialization
- [#15](https://github.com/estruyf/vscode-demo-time/issues/15): Hide the timer
  action when the timer is not enabled

## [0.0.39] - 2024-12-10

- [#10](https://github.com/estruyf/vscode-demo-time/issues/10): Added the
  `demoTime.highlightBlur` and `demoTime.highlightOpacity` settings to change
  the blur and opacity effect on the non-highlighted code
- [#14](https://github.com/estruyf/vscode-demo-time/issues/14): Added the
  `demoTime.highlightBackground` setting to change the highlight background
  color

## [0.0.38] - 2024-12-09

- Continue with the first demo step in the next act file if the current demo
  file is completed

## [0.0.37] - 2024-12-09

- [#2](https://github.com/estruyf/vscode-demo-time/issues/2): Added the ability
  to have a `variables.json` file to store variables/constants that can be used
  in the demo steps
- Added example snippets to the project

## [0.0.36] - 2024-12-09

- Added the `setSetting` action to update a setting value

## [0.0.35] - 2024-12-07

- Updated the README with snippets information

## [0.0.34] - 2024-12-07

- Added browser extension support

## [0.0.33] - 2024-12-06

- New `markdownPreview` action to open a markdown preview
- Added `path` property support for the `executeVSCodeCommand` action

## [0.0.32] - 2024-11-20

- Improved line by line insertion
- Added an action to show the demo step in the act file

## [0.0.31] - 2024-11-20

- Disable line insertion delay by default

## [0.0.30] - 2024-10-30

- Updated the line insertion deplay setting to `demoTime.lineInsertionDelay`
- Added the `lineInsertionDelay` property to the demo step schema so that you
  can define it per insert/replace step

## [0.0.29] - 2024-10-29

- Implement a line-by-line insert/replace action
- Configure the line-by-line insert/replace speed with the
  `demoTime.lineInsertionDelay` setting

## [0.0.28] - 2024-10-21

- Changed completed action icon color
- [#4](https://github.com/estruyf/vscode-demo-time/issues/4): Added the option
  to show a clock
- [#5](https://github.com/estruyf/vscode-demo-time/issues/5): Added the option
  to show a countdown timer

## [0.0.27] - 2024-10-17

- Optional start and end icons for the demo steps

## [0.0.26] - 2024-10-17

- Support setting custom icons for the demo steps

## [0.0.25] - 2024-10-17

- Add a collapse all button to the demo time panel

## [0.0.24] - 2024-10-14

- Select by ID if present, otherwise select by title

## [0.0.23] - 2024-10-14

- Show the correct next demo if started with the `demo-time.runById` command

## [0.0.22] - 2024-10-14

- Added the `demo-time.runById` command to execute a specific demo step from VS
  Code. Useful for Slidev integration.

## [0.0.21] - 2024-10-14

- Add JSONC parser to support comments in the act files

## [0.0.20] - 2024-06-07

- [#3](https://github.com/estruyf/vscode-demo-time/issues/3): Added a status bar
  item to show the next step to execute

## [0.0.19] - 2024-05-18

- [#1](https://github.com/estruyf/vscode-demo-time/issues/1): Added the ability
  to use snippets/templates in the demo steps

## [0.0.18] - 2024-02-01

- Update the README

## [0.0.17] - 2024-02-01

- Sort act files by name
- Fix issue where demos with the same name were all check when executed

## [0.0.16] - 2024-02-01

- Move order of open command to be able to open binary files

## [0.0.15] - 2024-01-30

- Added gif to the README

## [0.0.14] - 2024-01-30

- Added the `showInfoMessage` action to show an info message in Visual Studio
  Code

## [0.0.13] - 2023-12-20

- Added the step move up/down panel actions

## [0.0.12] - 2023-12-20

- `executeTerminalCommand` creates a specific terminal for Demo Time

## [0.0.11] - 2023-12-18

- Added the `executeVSCodeCommand` action to execute a VS Code command
- Added the `executeTerminalCommand` action to execute a shell command

## [0.0.10] - 2023-12-15

- Reveal range when highlighting code
- Added a zoom option to the highlight code action which can be enabled with the
  `demoTime.highlightZoomEnabled` setting

## [0.0.9] - 2023-12-14

- Change the highlight behaviour to show a rectangle around the code instead of
  selecting the code
- Added the `demoTime.highlightBorderColor` setting to change the border color
  of the highlight rectangle

## [0.0.8] - 2023-12-14

- Add a presentation mode which allows you to use a clicker to navigate through
  the demo steps

## [0.0.7] - 2023-12-14

- Keep state of the demo steps for the workspace
- Added a `start` action on the act file in the panel
- The `demo-time.start` command now runs the next step
- Added `reset` command
- Added `reset` action to the view title

## [0.0.6] - 2023-12-13

- Bring inserted or replaced lines into view
- Set the position of the cursor after inserting or replacing text to the start
  position

## [0.0.5] - 2023-12-12

- Added listener for act file changes
- Added `unselect` action
- Added `waitForTimeout` action
- Added `waitForInput` action
- Added `contentPath` property to demo steps to allow code snippets as files
  instead of content in the JSON
- `start` and `end` keywords for `position` property

## [0.0.4] - 2023-12-09

- Changed logo and banner on VS Code Marketplace

## [0.0.3] - 2023-12-09

- Added small logo for the activity bar
- Added welcome text with initialize command
- Added a view act file command and action in the panel
- Added a `No demo steps defined` message when no demo steps are defined

## [0.0.2] - 2023-12-08

- Added the first logo

## [0.0.1] - 2023-12-08

- Initial release
