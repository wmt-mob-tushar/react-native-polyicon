import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { parseString } from 'xml2js';
import { FontGlyph } from './font-generator';
import { SvgIcon } from './svg-loader';
import { Logger } from '../utils/logger';
import { ensureDirectoryExists } from '../utils/file-utils';

export interface FontelloConfig {
  name: string;
  css_prefix_text: string;
  css_use_suffix: boolean;
  hinting: boolean;
  units_per_em: number;
  ascent: number;
  glyphs: FontelloGlyph[];
}

export interface FontelloGlyph {
  uid: string;
  css: string;
  code: number;
  src: string;
  selected: boolean;
  svg: {
    path: string;
    width: number;
  };
  search: string[];
}

export async function generateFontelloConfig(
  icons: SvgIcon[],
  glyphs: FontGlyph[],
  fontName: string,
  cssPrefix: string,
  outputPath: string,
  logger: Logger
): Promise<FontelloConfig> {
  logger.step('Generating Fontello config...');

  const fontelloGlyphs: FontelloGlyph[] = [];

  for (let i = 0; i < icons.length; i++) {
    const icon = icons[i];
    const glyph = glyphs[i];

    try {
      const svgPath = await extractSvgPath(icon.content);

      fontelloGlyphs.push({
        uid: uuidv4().replace(/-/g, '').substring(0, 32),
        css: glyph.name,
        code: glyph.unicode,
        src: 'custom_icons',
        selected: true,
        svg: {
          path: svgPath.path,
          width: svgPath.width,
        },
        search: [glyph.name],
      });

      logger.detail(`  Config entry: "${glyph.name}" -> U+${glyph.unicode.toString(16).toUpperCase()}`);
    } catch (err) {
      logger.warning(`Failed to extract path from "${icon.filename}": ${(err as Error).message}`);
      // Still add the glyph with an empty path
      fontelloGlyphs.push({
        uid: uuidv4().replace(/-/g, '').substring(0, 32),
        css: glyph.name,
        code: glyph.unicode,
        src: 'custom_icons',
        selected: true,
        svg: {
          path: '',
          width: 1000,
        },
        search: [glyph.name],
      });
    }
  }

  const config: FontelloConfig = {
    name: fontName,
    css_prefix_text: cssPrefix,
    css_use_suffix: false,
    hinting: true,
    units_per_em: 1000,
    ascent: 850,
    glyphs: fontelloGlyphs,
  };

  // Write config file
  const absoluteOutput = path.resolve(outputPath);
  ensureDirectoryExists(absoluteOutput);
  fs.writeFileSync(absoluteOutput, JSON.stringify(config, null, 2), 'utf8');

  logger.success(`Fontello config generated: ${outputPath} (${fontelloGlyphs.length} icons)`);
  return config;
}

async function extractSvgPath(svgContent: string): Promise<{ path: string; width: number }> {
  return new Promise((resolve, reject) => {
    parseString(svgContent, { explicitArray: false }, (err, result) => {
      if (err) {
        reject(new Error(`SVG parse error: ${err.message}`));
        return;
      }

      try {
        const svg = result.svg;
        let width = 1000;

        // Parse viewBox or width
        if (svg.$ && svg.$.viewBox) {
          const parts = svg.$.viewBox.split(/[\s,]+/).map(Number);
          if (parts.length >= 4) {
            width = parts[2];
          }
        } else if (svg.$ && svg.$.width) {
          width = parseFloat(svg.$.width) || 1000;
        }

        // Extract all path data
        const paths = collectPaths(svg);
        resolve({ path: paths.join(' '), width });
      } catch (e) {
        reject(new Error(`SVG structure error: ${(e as Error).message}`));
      }
    });
  });
}

function collectPaths(node: any): string[] {
  const paths: string[] = [];

  if (!node || typeof node !== 'object') return paths;

  // Direct path element
  if (node.$ && node.$.d) {
    paths.push(node.$.d);
  }

  // Child path elements
  if (node.path) {
    const pathNodes = Array.isArray(node.path) ? node.path : [node.path];
    for (const p of pathNodes) {
      if (p.$ && p.$.d) {
        paths.push(p.$.d);
      }
    }
  }

  // Recurse into groups
  if (node.g) {
    const groups = Array.isArray(node.g) ? node.g : [node.g];
    for (const g of groups) {
      paths.push(...collectPaths(g));
    }
  }

  // Handle other shape elements (rect, circle, etc.) — their paths need conversion
  // For now, only <path> elements are supported in config.json
  // The TTF font handles all shapes via svgicons2svgfont

  return paths;
}
