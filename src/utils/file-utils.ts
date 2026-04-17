import * as fs from 'fs';
import * as path from 'path';

export function ensureDirectoryExists(filePath: string): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function writeFileWithBackup(filePath: string, content: string): void {
  ensureDirectoryExists(filePath);
  if (fs.existsSync(filePath)) {
    const backupPath = filePath + '.bak';
    fs.copyFileSync(filePath, backupPath);
  }
  fs.writeFileSync(filePath, content, 'utf8');
}

export function writeBinaryFile(filePath: string, data: Buffer): void {
  ensureDirectoryExists(filePath);
  fs.writeFileSync(filePath, data);
}

export function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

export function toPascalCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^(.)/, (_, c) => c.toUpperCase());
}

export function toCamelCase(str: string): string {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

/** Sanitize SVG filename into a valid JS identifier name */
export function sanitizeIconName(filename: string): string {
  // Remove extension
  let name = path.basename(filename, path.extname(filename));
  // Replace non-alphanumeric characters with hyphens
  name = name.replace(/[^a-zA-Z0-9-_]/g, '-');
  // Convert to kebab-case for the icon name
  name = toKebabCase(name);
  // Remove leading/trailing hyphens
  name = name.replace(/^-+|-+$/g, '');
  // Ensure it doesn't start with a number
  if (/^[0-9]/.test(name)) {
    name = 'icon-' + name;
  }
  return name || 'unnamed-icon';
}
