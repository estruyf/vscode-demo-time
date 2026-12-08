import { Uri, workspace } from 'vscode';
import { Extension } from './Extension';
import { DemoStatusBar } from './DemoStatusBar';
import { Logger } from './Logger';
import {
  extractThemeAtRules,
  getAbsolutePath,
  getNextSlideIndex,
  getTheme,
  getThemeAtRulesStyle,
  parseSlideFile,
  readFile,
  rebaseCssUrls,
  resolveSlideCodeFiles,
  scopeSlideStyles,
  ThemeAtRules,
  writeFile,
} from '../utils';
import {
  Action,
  Config,
  SlideLayout,
  SlideTheme,
  getTemplateErrorMessage,
  placeholderFormatting,
  renderTemplateError,
  transformMarkdown,
  tryConvertTemplateToHtml,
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
import { renderToString } from 'react-dom/server';
import { getCodeHighlightPlugins } from '@demotime/common/out/codeHighlight';
import { resolve } from 'mlly';
import { Preview } from '../preview/Preview';
import { DemoRunner } from './DemoRunner';
import { Slides } from './Slides';
import type { BrowserType } from 'playwright-chromium';

export class ScreenshotService {
  private static cachedScreenshot: { key: string; value: string } | null = null;

  public static async generate(): Promise<string | null> {
    try {
      const slideData = await ScreenshotService.getTargetSlide();
      if (!slideData) {
        return null;
      }

      // Always render fresh HTML, the screenshot cache only holds PNG data URLs
      return await ScreenshotService.generateSlideHtml(
        slideData.targetSlide,
        slideData.placeholders,
      );
    } catch (error) {
      Logger.error(`Error generating next slide preview: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Get a screenshot of the next slide
   * Returns a base64-encoded PNG image or null if no slide available
   */
  public static async getNextSlideScreenshot(): Promise<string | null> {
    try {
      const { chromium } = await ScreenshotService.getPlaywright();
      if (!chromium) {
        Logger.error('Playwright is not available');
        return null;
      }

      const slideData = await ScreenshotService.getTargetSlide();
      if (!slideData) {
        return null;
      }

      const { targetSlide, cacheKey, placeholders } = slideData;

      if (ScreenshotService.cachedScreenshot?.key === cacheKey) {
        Logger.info('Returning cached next slide screenshot');
        return ScreenshotService.cachedScreenshot.value;
      }

      // Generate screenshot
      const screenshot = await ScreenshotService.generateScreenshot(
        chromium,
        targetSlide,
        placeholders,
      );

      ScreenshotService.cachedScreenshot = { key: cacheKey, value: screenshot };

      return screenshot;
    } catch (error) {
      Logger.error(`Error generating next slide screenshot: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Get the target slide for the next slide (either current demo's next slide or next demo's first slide)
   */
  private static async getTargetSlide(): Promise<{
    targetSlide: any;
    cacheKey: string;
    placeholders: SlidePlaceholders;
  } | null> {
    const hasNextSlide = Preview.checkIfHasNextSlide();
    const crntSlideIdx = Preview.getCurrentSlideIndex();
    const demo = hasNextSlide ? DemoRunner.currentDemo : DemoStatusBar.getNextDemo();

    if (!demo) {
      Logger.info('No next demo available for screenshot');
      return null;
    }

    // Find the first openSlide step in the next demo
    const slideStep = demo.steps.find((step) => step.action === Action.OpenSlide && step.path);

    if (!slideStep || !slideStep.path) {
      Logger.info('No slide step found in next demo');
      return null;
    }

    const wsFolder = Extension.getInstance().workspaceFolder;
    if (!wsFolder) {
      Logger.error('No workspace folder found');
      return null;
    }

    // Get the slide content
    const slideUri = Uri.joinPath(wsFolder.uri, slideStep.path);
    const slideContent = await readFile(slideUri);

    if (!slideContent) {
      Logger.error('Failed to read slide content');
      return null;
    }

    // Parse and get the first slide (or specific slide index if specified)
    const slides = await parseSlideFile(slideContent, slideUri);

    if (slides.length === 0) {
      Logger.error('No slides parsed from content');
      return null;
    }

    const slideIndex = getNextSlideIndex(
      hasNextSlide,
      crntSlideIdx,
      slideStep.slide,
      slides,
      DemoRunner.getIsPresentationMode(),
    );
    let targetSlide = slides[slideIndex];
    const placeholders = await Slides.getSlidePlaceholders(slideStep.path, slideIndex, demo);
    // The placeholders are part of the key, so the screenshot updates when the slide number changes.
    // The content too, so it updates when the slide or a file it includes with `src` changes.
    const slideKey = JSON.stringify([targetSlide.content, targetSlide.frontmatter]);
    let cacheKey = `${slideUri.toString()}#${slideIndex}#${JSON.stringify(placeholders)}#${slideKey}`;

    // Code blocks can show code from other files, which can change without the slide changing
    const codeFiles = await resolveSlideCodeFiles(targetSlide.content, slideUri);
    if (codeFiles.files.length > 0) {
      targetSlide = { ...targetSlide, content: codeFiles.markdown };
      cacheKey += `#${codeFiles.markdown}`;
    }

    return { targetSlide, cacheKey, placeholders };
  }

  /**
   * Clear the cached screenshot
   */
  public static clearCache(): void {
    ScreenshotService.cachedScreenshot = null;
  }

  /**
   * Get Playwright module
   */
  public static async getPlaywright(): Promise<typeof import('playwright-chromium')> {
    const wsFolder = Extension.getInstance().workspaceFolder;

    try {
      return await import(await resolve('playwright-chromium', { url: wsFolder?.uri.fsPath }));
    } catch {}

    try {
      return await import('playwright-chromium');
    } catch {
      throw new Error('Playwright not found. Please install playwright-chromium.');
    }
  }

  /**
   * Generate a screenshot from slide content
   */
  private static async generateScreenshot(
    chromium: BrowserType<{}>,
    slide: any,
    placeholders?: SlidePlaceholders,
  ): Promise<string> {
    const browser = await chromium.launch({
      args: ['--allow-file-access-from-files', '--enable-local-file-accesses'],
    });

    try {
      const context = await browser.newContext({
        viewport: { width: 960, height: 540 }, // 16:9 aspect ratio
      });
      const page = await context.newPage();

      // Generate HTML for the slide
      const html = await ScreenshotService.generateSlideHtml(slide, placeholders);

      // Load the HTML
      const workspaceFolder = Extension.getInstance().workspaceFolder;
      if (!workspaceFolder) {
        throw new Error('No workspace folder found');
      }

      const baseUri = workspaceFolder.uri.with({
        path: workspaceFolder.uri.path.endsWith('/')
          ? workspaceFolder.uri.path
          : `${workspaceFolder.uri.path}/`,
      });

      await page.goto(baseUri.toString(true));
      await page.setContent(html, { waitUntil: 'networkidle' });
      await page.waitForLoadState('networkidle');
      await page.emulateMedia({ media: 'print' });

      // Scales down the content of a slide with `autoFit: true` that doesn't fit
      await page.evaluate(getSlideAutoFitScript());

      // Take screenshot
      const screenshot = await page.screenshot({
        type: 'png',
        fullPage: false,
        clip: { x: 0, y: 0, width: 960, height: 540 },
        omitBackground: false,
      });

      await page.close();
      await context.close();
      await browser.close();

      // Convert to base64
      return `data:image/png;base64,${screenshot.toString('base64')}`;
    } catch (error) {
      await browser.close();
      throw error;
    }
  }

  /**
   * Render a custom layout, or an error block when the layout is missing or invalid
   */
  public static async renderCustomLayout(
    layoutUri: Uri,
    layoutPath: string,
    data: { metadata: any; content: string },
  ): Promise<string> {
    const errorOptions = { title: 'Custom layout error', path: layoutPath };

    let layoutContent: string;
    try {
      layoutContent = await readFile(layoutUri);
    } catch (e) {
      const message = `The layout file could not be read: ${(e as Error).message}`;
      Logger.error(getTemplateErrorMessage(errorOptions, message));
      return renderTemplateError(errorOptions, message);
    }

    const { html, error } = tryConvertTemplateToHtml(layoutContent, data, errorOptions);
    if (error) {
      Logger.error(error);
    }
    return html;
  }

  public static async getThemeCss(slideTheme: SlideTheme): Promise<string> {
    let themeCss: string | null = null;
    const extensionPath = Extension.getInstance().extensionPath;

    if (slideTheme === SlideTheme.default) {
      themeCss = await readFile(
        Uri.joinPath(Uri.file(extensionPath), 'assets', 'styles', 'themes', 'default.css'),
      );
    } else if (slideTheme === SlideTheme.minimal) {
      themeCss = await readFile(
        Uri.joinPath(Uri.file(extensionPath), 'assets', 'styles', 'themes', 'minimal.css'),
      );
    } else if (slideTheme === SlideTheme.monomi) {
      themeCss = await readFile(
        Uri.joinPath(Uri.file(extensionPath), 'assets', 'styles', 'themes', 'monomi.css'),
      );
    } else if (slideTheme === SlideTheme.unnamed) {
      themeCss = await readFile(
        Uri.joinPath(Uri.file(extensionPath), 'assets', 'styles', 'themes', 'unnamed.css'),
      );
    } else if (slideTheme === SlideTheme.quantum) {
      themeCss = await readFile(
        Uri.joinPath(Uri.file(extensionPath), 'assets', 'styles', 'themes', 'quantum.css'),
      );
    } else if (slideTheme === SlideTheme.frost) {
      themeCss = await readFile(
        Uri.joinPath(Uri.file(extensionPath), 'assets', 'styles', 'themes', 'frost.css'),
      );
    } else if (slideTheme === SlideTheme.pixels) {
      themeCss = await readFile(
        Uri.joinPath(Uri.file(extensionPath), 'assets', 'styles', 'themes', 'pixels.css'),
      );
    }

    const removeCustomVariant = (css: string) =>
      css.replace(/@custom-variant dark\s*\(&:is\(\.vscode-dark \*\)\);?/g, '');
    themeCss = removeCustomVariant(themeCss || '');

    return themeCss || '';
  }

  /**
   * Generate HTML for a single slide
   */
  private static async generateSlideHtml(
    slide: any,
    placeholders?: SlidePlaceholders,
  ): Promise<string> {
    const extension = Extension.getInstance();
    const theme = await getTheme(undefined);
    const ext = Extension.getInstance();
    const headerSetting = ext.getSetting<string>(Config.slides.slideHeaderTemplate);
    const footerSetting = ext.getSetting<string>(Config.slides.slideFooterTemplate);

    // Transform markdown to HTML
    const vfile = await transformMarkdown(
      placeholderFormatting(slide.content),
      undefined,
      undefined,
      undefined,
      getCodeHighlightPlugins(theme),
      undefined,
    );
    let { reactContent } = vfile;

    const slideTheme = slide.frontmatter.theme || SlideTheme.default;
    const layout = slide.frontmatter.customLayout
      ? slide.frontmatter.customLayout
      : slide.frontmatter.layout || SlideLayout.Default;
    const image = slide.frontmatter.image || undefined;
    const customTheme = slide.frontmatter.customTheme || undefined;
    const customLayout = slide.frontmatter.customLayout || undefined;
    let headerTemplate = slide.frontmatter.header || undefined;
    let footerTemplate = slide.frontmatter.footer || undefined;

    if (!headerTemplate && headerSetting) {
      const abs = getAbsolutePath(headerSetting);
      headerTemplate = await readFile(abs);
    }

    if (!footerTemplate && footerSetting) {
      const abs = getAbsolutePath(footerSetting);
      footerTemplate = await readFile(abs);
    }

    const templateData = getTemplateData(slide.frontmatter, {
      ...placeholders,
      slideTitle: getSlideHeading(slide.content),
    });
    const progressHtml = renderProgressBar(
      getProgressBarPosition(
        ext.getSetting<string>(Config.slides.slideProgressBar),
        slide.frontmatter.progress,
      ),
      placeholders?.crntSlideIdx,
      placeholders?.totalSlides,
    );

    if (headerTemplate) {
      const { html: headerHtml, error } = tryConvertTemplateToHtml(headerTemplate, templateData, {
        title: 'Header template error',
        compact: true,
      });
      if (error) {
        Logger.error(error);
      }
      headerTemplate = headerHtml;
    }
    if (footerTemplate) {
      const { html: footerHtml, error } = tryConvertTemplateToHtml(footerTemplate, templateData, {
        title: 'Footer template error',
        compact: true,
      });
      if (error) {
        Logger.error(error);
      }
      footerTemplate = footerHtml;
    }

    let html = renderToString(reactContent);

    if (customLayout) {
      const wsFolder = extension.workspaceFolder;
      if (wsFolder) {
        const customLayoutPath = Uri.joinPath(wsFolder.uri, customLayout);
        html = await ScreenshotService.renderCustomLayout(customLayoutPath, customLayout, {
          metadata: { ...slide.frontmatter, webViewUrl: wsFolder.uri.toString() },
          content: html,
        });
      }
    }

    // Isolate the styles for the custom layout to the slide
    html = scopeSlideStyles(html, '#slide-1');

    // Load the appropriate theme CSS
    const themeCss = await ScreenshotService.getThemeCss(slideTheme);

    // Load base styles
    const baseStyles = await readFile(
      Uri.joinPath(
        Uri.parse(Extension.getInstance().extensionPath),
        'assets',
        'styles',
        'print.css',
      ),
    );
    const processedBaseStyles = await ScreenshotService.insertCssVariables(baseStyles);

    // Build the full HTML page with proper theme and layout
    const slideBg =
      image && layout !== SlideLayout.ImageLeft && layout !== SlideLayout.ImageRight
        ? `background-image: url(${image});`
        : toStyleAttribute(getSlideBackgroundStyles(slide.frontmatter));

    // Custom themes on global level
    const customThemes = [];
    // The `@import` and `@font-face` rules of the custom theme, which go in a plain style block
    const themeAtRules: ThemeAtRules = { imports: [], fontFaces: [] };
    const customThemeUrls = [];
    const globalCustomTheme = extension.getSetting<string>(Config.slides.customTheme);
    if (globalCustomTheme) {
      const workspaceFolder = extension.workspaceFolder;
      if (globalCustomTheme.startsWith('http')) {
        customThemeUrls.push(globalCustomTheme);
      } else if (workspaceFolder) {
        const themeUri = Uri.joinPath(workspaceFolder.uri, globalCustomTheme);
        const theme = await readFile(themeUri);
        if (theme) {
          customThemes.push(
            extractThemeAtRules(rebaseCssUrls(theme, themeUri.toString()), themeAtRules),
          );
        }
      }
    }

    const fullHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <style type="text/tailwindcss">
  ${processedBaseStyles}
  ${themeCss}
  </style>
  ${getThemeAtRulesStyle(themeAtRules)}
  ${
    customThemes.length ? `<style type="text/tailwindcss">${customThemes.join('\n')}</style>` : ``
  }  
  ${customThemeUrls.map((url) => `<link rel="stylesheet" href="${url}">`).join('\n')}  
  ${customTheme ? `<link rel="stylesheet" href="${customTheme}">` : ''}
</head>
<body>
  <div class="w-full h-full flex items-center justify-center" id="slide-1">
    <div class="slide ${slideTheme.toLowerCase()}" data-theme="${slideTheme.toLowerCase()}" data-layout="${layout.toLowerCase()}">
      <div class="slide__container">
        <div class="slide__layout ${layout.toLowerCase()} ${getSlideClassNames(slide.frontmatter)}" style="${slideBg}">
          ${headerTemplate ? `<header class="slide__header">${headerTemplate}</header>` : ''}

          ${
            layout === SlideLayout.ImageLeft
              ? `<div class="slide__image_left" style="background-image: url(${image});"></div>`
              : ``
          }

          <div class="slide__content"${isAutoFitEnabled(slide.frontmatter) ? ` ${AUTO_FIT_ATTRIBUTE}` : ``}>
            <div class="${customLayout ? `slide__content__custom` : `slide__content__inner`}">
              ${html}
            </div>
          </div>

          ${
            layout === SlideLayout.ImageRight
              ? `<div class="slide__image_right" style="background-image: url(${image});"></div>`
              : ``
          }

          ${footerTemplate ? `<footer class="slide__footer">${footerTemplate}</footer>` : ''}

          ${progressHtml}
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

    const isDebug = Extension.getInstance().getSetting<boolean>(Config.debug);
    if (isDebug) {
      const workspaceFolder = Extension.getInstance().workspaceFolder;
      if (!workspaceFolder) {
        return fullHtml;
      }

      await writeFile(Uri.joinPath(workspaceFolder.uri, 'slide.debug.html'), fullHtml);
    }
    return fullHtml;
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
