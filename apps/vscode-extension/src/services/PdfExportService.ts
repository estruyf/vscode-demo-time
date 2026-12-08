import { resolve } from 'mlly';
import { Notifications } from './Notifications';
import { Subscription } from '../models';
import { Extension } from './Extension';
import { DemoFileProvider, Logger, Slides } from '.';
import {
  extractThemeAtRules,
  getAbsolutePath,
  getTheme,
  getThemeAtRulesStyle,
  parseSlideFile,
  readFile,
  rebaseCssUrls,
  resolveSlideCodeFiles,
  scopeSlideStyles,
  ThemeAtRules,
  sortFiles,
  writeFile,
} from '../utils';
import {
  commands,
  Uri,
  workspace,
  WorkspaceFolder,
  window,
  ProgressLocation,
  env,
  ColorThemeKind,
} from 'vscode';
import { Page } from 'playwright-chromium';
import { General } from '../constants';
import { renderToString } from 'react-dom/server';
import { getCodeHighlightPlugins } from '@demotime/common/out/codeHighlight';
import {
  Action,
  COMMAND,
  Config,
  tryConvertTemplateToHtml,
  SlideLayout,
  SlideTheme,
  Step,
  transformMarkdown,
  placeholderFormatting,
  getDemosFromConfig,
  isSlideHidden,
  getProgressBarPosition,
  getSlideHeading,
  getTemplateData,
  renderProgressBar,
  SlidePlaceholders,
  AUTO_FIT_ATTRIBUTE,
  getSlideAutoFitScript,
  isAutoFitEnabled,
  getSlideBackgroundStyles,
  getSlideClassNames,
  toStyleAttribute,
} from '@demotime/common';
import { ScreenshotService } from './ScreenshotService';

/**
 * Where the speaker notes of a slide go in the PDF
 */
type PdfNotesPlacement = 'none' | 'below' | 'page';

export class PdfExportService {
  private static workspaceFolder: WorkspaceFolder | undefined;

  public static register() {
    const subscriptions: Subscription[] = Extension.getInstance().subscriptions;
    PdfExportService.init();

    subscriptions.push(commands.registerCommand(COMMAND.exportToPdf, PdfExportService.exportToPdf));
  }

  public static init() {
    // Get the workspace folder
    const workspaceFolder = workspace.workspaceFolders?.[0];
    if (workspaceFolder) {
      PdfExportService.workspaceFolder = workspaceFolder;
    }
  }

  /**
   * Export all slides from act files to a PDF
   */
  public static async exportToPdf(): Promise<void> {
    if (!PdfExportService.workspaceFolder) {
      Notifications.error('No workspace folder found.');
      return;
    }

    try {
      await window.withProgress(
        {
          location: ProgressLocation.Notification,
          title: 'Exporting slides to PDF',
          cancellable: false,
        },
        async (progress) => {
          const { chromium } = await PdfExportService.getPlaywright();
          const browser = await chromium.launch({
            args: ['--allow-file-access-from-files', '--enable-local-file-accesses'],
          });
          const context = await browser.newContext();
          const page = await context.newPage();

          // Get all act files
          let demoFiles = await DemoFileProvider.getFiles();
          if (!demoFiles) {
            Notifications.error('No act files found.');
            return;
          }

          // Sort the act files by their paths
          demoFiles = sortFiles(demoFiles).reduce(
            (sortedFiles, key) => {
              if (demoFiles) {
                sortedFiles[key] = demoFiles[key];
              }
              return sortedFiles;
            },
            {} as typeof demoFiles,
          );

          // Get all slide actions, with the act and scene that open them
          const slideActions: { step: Step; actTitle?: string; sceneTitle?: string }[] = [];
          for (const demoFile of Object.values(demoFiles)) {
            const demos = getDemosFromConfig(demoFile as any);
            for (const demo of demos) {
              for (const step of demo.steps) {
                if (step.action === Action.OpenSlide && step.path) {
                  slideActions.push({
                    step,
                    actTitle: (demoFile as any)?.title,
                    sceneTitle: demo.title,
                  });
                }
              }
            }
          }

          // Retrieving slide contents
          progress.report({ message: 'Retrieving slide contents...' });
          const slideContents = [];
          for (const { step, actTitle, sceneTitle } of slideActions) {
            const slideUri = Uri.joinPath(
              PdfExportService.workspaceFolder?.uri as Uri,
              step.path as string,
            );
            const content = await readFile(slideUri);
            slideContents.push({ content, actTitle, sceneTitle, slideUri });
          }

          if (slideContents.length === 0) {
            Notifications.error('No slides found.');
            return;
          }

          let pdfPath: Uri | undefined = Uri.joinPath(
            PdfExportService.workspaceFolder?.uri as Uri,
            General.pdfExportFile,
          );
          pdfPath = await window.showSaveDialog({
            defaultUri: pdfPath,
            filters: {
              pdf: ['pdf'],
            },
            saveLabel: 'Export',
            title: 'Export slides to PDF',
          });

          if (!pdfPath) {
            Notifications.infoWithProgress('Export cancelled.');
            return;
          }

          // Generate HTML for all slides
          progress.report({ message: 'Generating HTML for slides...' });
          const html = await PdfExportService.generateSlidesHtml(slideContents);
          const tempHtmlOutputPath = Uri.joinPath(
            PdfExportService.workspaceFolder?.uri as Uri,
            General.htmlExportFile,
          );
          await writeFile(tempHtmlOutputPath, html);

          // Convert HTML to PDF
          progress.report({ message: 'Converting HTML to PDF...' });
          await PdfExportService.generatePdfFromHtml(
            page,
            tempHtmlOutputPath.fsPath,
            pdfPath.fsPath,
          );

          // Clean up
          await page.close();
          await context.close();
          await browser.close();

          const isDebug = Extension.getInstance().getSetting<boolean>(Config.debug);
          if (Extension.getInstance().isProductionMode && !isDebug) {
            // Delete the temporary HTML file
            await workspace.fs.delete(tempHtmlOutputPath);
          }

          // Open the generated PDF
          await env.openExternal(pdfPath);
          Notifications.infoWithProgress('Slides exported to PDF successfully.');
        },
      );
    } catch (error) {
      Notifications.error(`Error exporting slides to PDF: ${(error as Error).message}`);
      return;
    }
  }

  private static async getPlaywright(): Promise<typeof import('playwright-chromium')> {
    const playwrightModule = await ScreenshotService.getPlaywright();
    if (playwrightModule) {
      return playwrightModule;
    }

    const markdownContent = `
  # Playwright Not Found

  To export slides to PDF, you need to install Playwright Chromium. Please run the following command in your terminal:

  \`\`\`bash
  npm i playwright-chromium -D
  \`\`\`

  Once installed, try exporting the slides again.
  `;

    const tempMarkdownPath = Uri.joinPath(
      PdfExportService.workspaceFolder?.uri as Uri,
      'playwright-instructions.md',
    );
    await writeFile(tempMarkdownPath, markdownContent);

    await commands.executeCommand('markdown.showPreview', tempMarkdownPath);
    throw new Error('Playwright not found. Instructions have been opened in a markdown preview.');
  }

  /**
   * Generate HTML for slides using the existing markdown processing pipeline
   */
  private static async generateSlidesHtml(
    slides: { content: string; actTitle?: string; sceneTitle?: string; slideUri?: Uri }[],
  ): Promise<string> {
    const theme = await getTheme(undefined);
    const ext = Extension.getInstance();
    const headerSetting = ext.getSetting<string>(Config.slides.slideHeaderTemplate);
    const footerSetting = ext.getSetting<string>(Config.slides.slideFooterTemplate);
    const includeHidden = ext.getSetting<boolean>(Config.pdfExport.includeHiddenSlides) || false;
    const notesPlacement = ext.getSetting<PdfNotesPlacement>(Config.pdfExport.notes) || 'none';
    const progressSetting = ext.getSetting<string>(Config.slides.slideProgressBar);
    const presentationTitle =
      ext.getSetting<string>(Config.slides.presentationTitle) ||
      PdfExportService.workspaceFolder?.name;

    // Generate slide content HTML
    const slideContents = [];

    let idx = 0;
    // The slide number for `{{crntSlideIdx}}`, which doesn't count hidden slides
    let slideNr = 0;
    const totalSlides = await Slides.getTotalSlides();

    for (const slide of slides) {
      try {
        const allSlides = await parseSlideFile(slide.content, slide.slideUri);
        for (const crntSlide of allSlides) {
          const isHidden = isSlideHidden(crntSlide);
          if (isHidden && !includeHidden) {
            continue;
          }
          if (!isHidden) {
            slideNr++;
          }

          const { markdown: slideMarkdown } = await resolveSlideCodeFiles(
            crntSlide.content,
            slide.slideUri,
          );
          const vfile = await transformMarkdown(
            placeholderFormatting(slideMarkdown),
            undefined,
            undefined,
            undefined,
            getCodeHighlightPlugins(theme),
            undefined,
          );
          let { reactContent } = vfile;

          let notesHtml: string | undefined;
          if (notesPlacement !== 'none' && crntSlide.notes) {
            const notesFile = await transformMarkdown(
              crntSlide.notes,
              undefined,
              undefined,
              undefined,
              getCodeHighlightPlugins(theme),
              undefined,
            );
            notesHtml = renderToString(notesFile.reactContent);
          }

          const slideTheme = crntSlide.frontmatter.theme || SlideTheme.default;
          const layout = crntSlide.frontmatter.customLayout
            ? crntSlide.frontmatter.customLayout
            : crntSlide.frontmatter.layout || SlideLayout.Default;
          const image = crntSlide.frontmatter.image || undefined;
          const video = crntSlide.frontmatter.video || undefined;
          const customTheme = crntSlide.frontmatter.customTheme || undefined;
          const customLayout = crntSlide.frontmatter.customLayout || undefined;
          let headerTemplate = crntSlide.frontmatter.header || undefined;
          let footerTemplate = crntSlide.frontmatter.footer || undefined;

          if (!headerTemplate && headerSetting) {
            const abs = getAbsolutePath(headerSetting);
            headerTemplate = await readFile(abs);
          }

          if (!footerTemplate && footerSetting) {
            const abs = getAbsolutePath(footerSetting);
            footerTemplate = await readFile(abs);
          }

          const placeholders: SlidePlaceholders = {
            crntSlideIdx: isHidden ? undefined : slideNr,
            totalSlides,
            slideTitle: getSlideHeading(crntSlide.content),
            sceneTitle: slide.sceneTitle,
            actTitle: slide.actTitle,
            presentationTitle,
          };
          const templateData = getTemplateData(crntSlide.frontmatter, placeholders);
          const progressHtml = renderProgressBar(
            getProgressBarPosition(progressSetting, crntSlide.frontmatter.progress),
            placeholders.crntSlideIdx,
            totalSlides,
          );

          if (headerTemplate) {
            const { html: headerHtml, error } = tryConvertTemplateToHtml(
              headerTemplate,
              templateData,
              {
                title: 'Header template error',
                compact: true,
              },
            );
            if (error) {
              Logger.error(error);
            }
            headerTemplate = headerHtml;
          }
          if (footerTemplate) {
            const { html: footerHtml, error } = tryConvertTemplateToHtml(
              footerTemplate,
              templateData,
              {
                title: 'Footer template error',
                compact: true,
              },
            );
            if (error) {
              Logger.error(error);
            }
            footerTemplate = footerHtml;
          }

          let html = renderToString(reactContent);
          if (customLayout) {
            const customLayoutPath = Uri.joinPath(
              PdfExportService.workspaceFolder?.uri as Uri,
              customLayout,
            );
            html = await ScreenshotService.renderCustomLayout(customLayoutPath, customLayout, {
              metadata: {
                ...crntSlide.frontmatter,
                webViewUrl: PdfExportService.workspaceFolder?.uri.toString(),
              },
              content: html,
            });
          }

          // Isolate the styles for the custom layout to the slide
          html = scopeSlideStyles(html, `#slide-${idx + 1}`);

          slideContents.push({
            html,
            theme: slideTheme,
            layout,
            image,
            video,
            customTheme,
            customLayout,
            headerTemplate,
            footerTemplate,
            progressHtml,
            notesHtml,
            autoFit: isAutoFitEnabled(crntSlide.frontmatter),
            className: getSlideClassNames(crntSlide.frontmatter),
            background: toStyleAttribute(getSlideBackgroundStyles(crntSlide.frontmatter)),
          });

          idx++;
        }
      } catch (error) {
        Logger.error(`Error processing slide content: ${(error as Error).message}`);

        idx++;
      }
    }

    const extensionPath = Extension.getInstance().extensionPath;
    const exportStyles = await readFile(
      Uri.joinPath(Uri.parse(extensionPath), 'assets', 'styles', 'print.css'),
    );
    const css = await PdfExportService.insertCssVariables(exportStyles);

    let defaultTheme = await ScreenshotService.getThemeCss(SlideTheme.default);
    let minimalTheme = await ScreenshotService.getThemeCss(SlideTheme.minimal);
    let monomiTheme = await ScreenshotService.getThemeCss(SlideTheme.monomi);
    let unnamedTheme = await ScreenshotService.getThemeCss(SlideTheme.unnamed);
    let quantumTheme = await ScreenshotService.getThemeCss(SlideTheme.quantum);
    let frostTheme = await ScreenshotService.getThemeCss(SlideTheme.frost);
    let pixelsTheme = await ScreenshotService.getThemeCss(SlideTheme.pixels);

    const webcomponentsUrl = Uri.joinPath(
      Uri.parse(extensionPath),
      'out',
      'webcomponents',
      'index.mjs',
    ).toString();

    const customComponents = [];
    const customComponentsUrls = [];
    const extension = Extension.getInstance();
    const webComponents = extension.getSetting<string[]>(Config.webcomponents.scripts);
    const workspaceFolder = extension.workspaceFolder;

    if (webComponents) {
      for (const webComponent of webComponents) {
        if (webComponent.startsWith('http')) {
          customComponentsUrls.push(webComponent);
        } else if (workspaceFolder) {
          const component = await readFile(Uri.joinPath(workspaceFolder.uri, webComponent));
          if (component) {
            customComponents.push(component);
          }
        }
      }
    }

    const customThemes = [];
    const customThemeUrls = [];
    // The `@import` and `@font-face` rules of the custom themes, which go in a plain style block
    const themeAtRules: ThemeAtRules = { imports: [], fontFaces: [] };
    const customTheme = extension.getSetting<string>(Config.slides.customTheme);
    if (customTheme) {
      if (customTheme.startsWith('http')) {
        customThemeUrls.push(customTheme);
      } else if (workspaceFolder) {
        const themeUri = Uri.joinPath(workspaceFolder.uri, customTheme);
        const theme = await readFile(themeUri);
        if (theme) {
          customThemes.push(
            extractThemeAtRules(rebaseCssUrls(theme, themeUri.toString()), themeAtRules),
          );
        }
      }
    }

    // Get workspace title
    const workspaceTitle = workspace.name || 'Demo Time';

    // Get color theme
    const colorTheme = window.activeColorTheme;
    const isDark =
      colorTheme.kind === ColorThemeKind.Dark || colorTheme.kind === ColorThemeKind.HighContrast;

    // Create the HTML document with all slides
    let html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${workspaceTitle}</title>
  <script type="module">
    import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';

    mermaid.initialize({ startOnLoad: true, theme: "${isDark ? 'dark' : 'default'}" });
  </script>
  
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>

  <script src="${webcomponentsUrl}" type="module"></script>

  ${customComponentsUrls.map((url) => `<script type="module" src="${url}"></script>`).join('\n')}
  ${customComponents.map((component) => `<script type="module">${component}</script>`).join('\n')}

  <style type="text/tailwindcss">
  ${css}
  </style>
</head>
<body data-demotime-static>
    `;

    // Add each slide as a div
    const allSlides = slideContents.filter((slide) => slide !== undefined);

    let index = 0;

    const slideThemes: { [theme: string]: number[] } = {
      [SlideTheme.default]: [],
      [SlideTheme.minimal]: [],
      [SlideTheme.monomi]: [],
      [SlideTheme.unnamed]: [],
      [SlideTheme.quantum]: [],
      [SlideTheme.frost]: [],
      [SlideTheme.pixels]: [],
    };

    for (const slide of allSlides) {
      if (slide) {
        const slideTheme = await PdfExportService.getCustomTheme(slide.customTheme || '');
        const css = slideTheme ? extractThemeAtRules(slideTheme, themeAtRules) : undefined;
        const slideBg =
          slide.image &&
          slide.layout !== SlideLayout.ImageLeft &&
          slide.layout !== SlideLayout.ImageRight
            ? `background-image: url(${slide.image});`
            : slide.background;

        if (slide.theme === SlideTheme.default) {
          slideThemes.default.push(index + 1);
        } else if (slide.theme === SlideTheme.minimal) {
          slideThemes.minimal.push(index + 1);
        } else if (slide.theme === SlideTheme.monomi) {
          slideThemes.monomi.push(index + 1);
        } else if (slide.theme === SlideTheme.unnamed) {
          slideThemes.unnamed.push(index + 1);
        } else if (slide.theme === SlideTheme.quantum) {
          slideThemes.quantum.push(index + 1);
        } else if (slide.theme === SlideTheme.frost) {
          slideThemes.frost.push(index + 1);
        } else if (slide.theme === SlideTheme.pixels) {
          slideThemes.pixels.push(index + 1);
        }

        const slideHtml = `
<div class="w-full h-full flex items-center justify-center" id="slide-${index + 1}">
${css ? `<style type="text/tailwindcss">#slide-${index + 1} { ${css} }</style>` : ``}

  <div class="slide ${slide.theme.toLowerCase()}" data-theme="${slide.theme.toLowerCase()}" data-layout="${slide.layout.toLowerCase()}" >
    <div class="slide__container">
      <div class="slide__layout ${slide.layout.toLowerCase()} ${slide.className}" style="${slideBg}">
        ${slide.headerTemplate ? `<header class="slide__header">${slide.headerTemplate}</header>` : ``}

        ${
          slide.layout === SlideLayout.ImageLeft
            ? `<div class="slide__image_left" style="background-image: url(${slide.image});"></div>`
            : ``
        }
        
        <div class="slide__content"${slide.autoFit ? ` ${AUTO_FIT_ATTRIBUTE}` : ``}>
          <div class="${slide.customLayout ? `slide__content__custom` : `slide__content__inner`}">
            ${slide.html}
          </div>
        </div>
      
        ${
          slide.layout === SlideLayout.ImageRight
            ? `<div class="slide__image_right" style="background-image: url(${slide.image});"></div>`
            : ``
        }

        ${slide.footerTemplate ? `<footer class="slide__footer">${slide.footerTemplate}</footer>` : ``}

        ${slide.progressHtml || ``}
      </div>
    </div>
  </div>
</div>`;

        if (slide.notesHtml && notesPlacement === 'below') {
          // The page gets the height of the slide and its notes in `generatePdfFromHtml`
          html += `<div class="slide-with-notes">${slideHtml}<div class="slide-notes">${slide.notesHtml}</div></div>`;
        } else if (slide.notesHtml && notesPlacement === 'page') {
          html += `${slideHtml}<div class="slide-notes slide-notes-page">${slide.notesHtml}</div>`;
        } else {
          html += slideHtml;
        }
      }

      index++;
    }

    // Add the themes to the HTML
    for (const [theme, slides] of Object.entries(slideThemes)) {
      if (slides.length > 0) {
        // `:where()` keeps the theme scoped to its slides without adding specificity, so the global
        // custom theme (added after it) and the per-slide custom theme (scoped with `#slide-N`) win
        const slideIds = slides.map((slideIndex) => `:where(#slide-${slideIndex})`).join(', ');

        if (theme === SlideTheme.default) {
          html += `<style type="text/tailwindcss">${slideIds} { ${defaultTheme} }</style>`;
        } else if (theme === SlideTheme.minimal) {
          html += `<style type="text/tailwindcss">${slideIds} { ${minimalTheme} }</style>`;
        } else if (theme === SlideTheme.monomi) {
          html += `<style type="text/tailwindcss">${slideIds} { ${monomiTheme} }</style>`;
        } else if (theme === SlideTheme.unnamed) {
          html += `<style type="text/tailwindcss">${slideIds} { ${unnamedTheme} }</style>`;
        } else if (theme === SlideTheme.quantum) {
          html += `<style type="text/tailwindcss">${slideIds} { ${quantumTheme} }</style>`;
        } else if (theme === SlideTheme.frost) {
          html += `<style type="text/tailwindcss">${slideIds} { ${frostTheme} }</style>`;
        } else if (theme === SlideTheme.pixels) {
          html += `<style type="text/tailwindcss">${slideIds} { ${pixelsTheme} }</style>`;
        }
      }
    }

    html += `
        ${getThemeAtRulesStyle(themeAtRules)}
        ${customThemes.length ? `<style type="text/tailwindcss">${customThemes.join('\n')}</style>` : ``}
        ${customThemeUrls.map((url) => `<link rel="stylesheet" href="${url}">`).join('\n')}
      </body>
      </html>
    `;

    return html;
  }

  /**
   * Generates a PDF file from an HTML file using a Puppeteer page instance.
   *
   * @param page - The Puppeteer `Page` instance used to load the HTML and generate the PDF.
   * @param htmlPath - The file path to the HTML file to be converted into a PDF.
   * @param pdfPath - The file path where the generated PDF will be saved.
   * @returns A promise that resolves to the file path of the generated PDF.
   *
   * @throws Will throw an error if the HTML file cannot be loaded or the PDF generation fails.
   */
  private static async generatePdfFromHtml(
    page: Page,
    htmlPath: string,
    pdfPath: string,
  ): Promise<string> {
    // Load the HTML file
    await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
    await page.waitForLoadState('networkidle');
    await page.emulateMedia({ media: 'print' });

    await page.waitForTimeout(5000);

    // Scales down the content of the slides with `autoFit: true` that don't fit
    await page.evaluate(getSlideAutoFitScript());

    // A slide with its notes below it gets a page with the height of both
    await page.evaluate(`(() => {
      const style = document.createElement('style');
      document.querySelectorAll('.slide-with-notes').forEach((element, idx) => {
        const name = 'slide-with-notes-' + idx;
        const height = Math.ceil(element.getBoundingClientRect().height);
        style.textContent += '@page ' + name + ' { size: 960px ' + height + 'px; margin: 0; }';
        element.style.setProperty('page', name);
      });
      document.head.appendChild(style);
    })()`);

    // Generate the PDF
    await page.pdf({
      path: pdfPath,
      width: '960px',
      height: '540px',
      printBackground: true,
      margin: {
        top: '0',
        right: '0',
        bottom: '0',
        left: '0',
      },
      preferCSSPageSize: true,
    });

    return pdfPath;
  }

  /**
   * Retrieves a custom theme as a string, either from a URL or a local file path.
   *
   * @param themePath - The path or URL to the custom theme. If the path is empty or undefined, the method returns `undefined`.
   * @returns A promise that resolves to the theme's CSS content as a string, or `undefined` if the theme could not be retrieved.
   *
   * @remarks
   * - If the `themePath` starts with "https://", the method fetches the theme from the URL.
   * - If the `themePath` is a local file path, it reads the file content from the workspace folder.
   * - If an error occurs during fetching or reading, an error notification is displayed, and the method returns `undefined`.
   */
  private static async getCustomTheme(themePath: string): Promise<string | undefined> {
    if (!themePath) {
      return undefined;
    }

    if (themePath.startsWith('https://')) {
      const response = await fetch(themePath);
      if (!response.ok) {
        Notifications.error(`Error fetching theme from URL: ${themePath}`);
        return undefined;
      }

      const css = await response.text();
      return rebaseCssUrls(css, themePath);
    }

    const uri = Uri.joinPath(PdfExportService.workspaceFolder?.uri as Uri, themePath);
    const fileContent = await readFile(uri);
    if (!fileContent) {
      Notifications.error(`Error reading theme file: ${themePath}`);
      return undefined;
    }
    return rebaseCssUrls(fileContent, uri.toString());
  }

  /**
   * Inserts CSS variables based on the current VS Code theme and editor settings into the provided CSS string.
   *
   * This method retrieves the active theme's color variables and the editor's font size and font family settings,
   * then constructs a `:root` CSS block containing these variables. The generated CSS is prepended to the provided
   * CSS string.
   *
   * @param css - The existing CSS string to which the theme and editor variables will be added. Defaults to an empty string.
   * @returns A promise that resolves to the updated CSS string with the inserted variables.
   */
  private static async insertCssVariables(css: string = ''): Promise<string> {
    const theme = await getTheme(undefined);
    if (!theme) {
      return css;
    }

    // Get the color variables from the theme
    const colors = Object.entries(theme.colors).reduce(
      (acc, [key, value]) => {
        acc[key] = value as string;
        return acc;
      },
      {} as Record<string, string>,
    );

    // Get the font size and family from the editor settings
    // --vscode-editor-font-size
    const editorFontSize = workspace.getConfiguration('editor').get('fontSize') as number;
    // --vscode-editor-font-family
    const editorFontFamily = workspace.getConfiguration('editor').get('fontFamily') as string;

    // Add the colors to the top of the CSS
    let updatedCss = '@reference "tailwindcss";\n\n';
    updatedCss += ':root {\n';
    updatedCss += `  --vscode-editor-font-size: ${editorFontSize}px;\n`;
    updatedCss += `  --vscode-editor-font-family: ${editorFontFamily};\n`;
    for (const [key, value] of Object.entries(colors)) {
      updatedCss += `  --vscode-${key.replace(/\./g, '-')}: ${value};\n`;
    }
    updatedCss += '}\n';
    updatedCss += css;

    return updatedCss;
  }
}
