import * as fs from 'fs';
import * as path from 'path';
import { Logger } from '../utils/logger';
import { sanitizeIconName } from '../utils/file-utils';

export interface SvgIcon {
  /** Sanitized icon name (kebab-case) */
  name: string;
  /** Original filename */
  filename: string;
  /** Full file path */
  filePath: string;
  /** Raw SVG content */
  content: string;
}

export function loadSvgs(
  svgDir: string,
  logger: Logger,
  recursive: boolean = false
): SvgIcon[] {
  const absoluteDir = path.resolve(svgDir);

  if (!fs.existsSync(absoluteDir)) {
    throw new Error(`SVG directory not found: ${absoluteDir}`);
  }

  const svgFiles = collectSvgFiles(absoluteDir, recursive);

  if (svgFiles.length === 0) {
    throw new Error(`No SVG files found in: ${absoluteDir}`);
  }

  logger.info(`Found ${svgFiles.length} SVG file(s) in "${svgDir}"`);

  const icons: SvgIcon[] = [];
  const nameSet = new Set<string>();

  for (const filePath of svgFiles.sort()) {
    const filename = path.basename(filePath);
    let name = sanitizeIconName(filename);

    // Handle duplicate names
    if (nameSet.has(name)) {
      let counter = 2;
      while (nameSet.has(`${name}-${counter}`)) {
        counter++;
      }
      const originalName = name;
      name = `${name}-${counter}`;
      logger.warning(`Duplicate icon name "${originalName}" from "${filename}". Renamed to "${name}".`);
    }

    nameSet.add(name);

    try {
      const content = fs.readFileSync(filePath, 'utf8');

      // Basic SVG validation
      if (!content.includes('<svg') || !content.includes('</svg>')) {
        logger.warning(`Skipping invalid SVG: "${filename}" (missing <svg> tags)`);
        continue;
      }

      icons.push({ name, filename, filePath, content });
      logger.detail(`Loaded: ${filename} -> "${name}"`);
    } catch (err) {
      logger.warning(`Failed to read "${filename}": ${(err as Error).message}`);
    }
  }

  if (icons.length === 0) {
    throw new Error('No valid SVG files could be loaded.');
  }

  logger.success(`Loaded ${icons.length} valid icon(s)`);
  return icons;
}

function collectSvgFiles(dir: string, recursive: boolean): string[] {
  const files: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isFile() && entry.name.toLowerCase().endsWith('.svg')) {
      files.push(fullPath);
    } else if (entry.isDirectory() && recursive) {
      files.push(...collectSvgFiles(fullPath, recursive));
    }
  }

  return files;
}
