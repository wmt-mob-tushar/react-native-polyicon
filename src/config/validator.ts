import * as fs from 'fs';
import * as path from 'path';
import { PolyiconConfig } from './config';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateConfig(config: PolyiconConfig, projectDir: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate name
  if (!config.name || typeof config.name !== 'string') {
    errors.push('Icon set "name" is required and must be a string.');
  } else if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(config.name)) {
    errors.push(
      `Icon set name "${config.name}" is invalid. Must start with a letter and contain only alphanumeric characters and underscores.`
    );
  }

  // Validate component_name if provided
  if (config.component_name && !/^[A-Z][a-zA-Z0-9]*$/.test(config.component_name)) {
    errors.push(
      `Component name "${config.component_name}" is invalid. Must be PascalCase (start with uppercase letter).`
    );
  }

  // Validate font output path
  if (!config.output.font_file) {
    errors.push('"output.font_file" is required.');
  } else if (!config.output.font_file.endsWith('.ttf')) {
    errors.push(`Font file must have .ttf extension. Got: "${config.output.font_file}"`);
  }

  // Validate config output path
  if (!config.output.config_file) {
    errors.push('"output.config_file" is required.');
  } else if (!config.output.config_file.endsWith('.json')) {
    errors.push(`Config file must have .json extension. Got: "${config.output.config_file}"`);
  }

  // Validate component output path
  if (!config.output.component_file) {
    errors.push('"output.component_file" is required.');
  } else {
    const ext = path.extname(config.output.component_file);
    if (!['.tsx', '.ts', '.jsx', '.js'].includes(ext)) {
      errors.push(
        `Component file must have .tsx, .ts, .jsx, or .js extension. Got: "${config.output.component_file}"`
      );
    }
  }

  // Validate SVG input directory
  if (!config.input.svg_dir) {
    errors.push('"input.svg_dir" is required.');
  } else {
    const svgDir = path.resolve(projectDir, config.input.svg_dir);
    if (!fs.existsSync(svgDir)) {
      errors.push(
        `SVG directory does not exist: "${config.input.svg_dir}". Run "react-native-polyicon init" first or create it manually.`
      );
    } else {
      const svgFiles = fs
        .readdirSync(svgDir)
        .filter((f) => f.toLowerCase().endsWith('.svg'));
      if (svgFiles.length === 0) {
        errors.push(
          `No SVG files found in "${config.input.svg_dir}". Add your SVG icons and try again.`
        );
      }
    }
  }

  // Validate css_prefix
  if (config.css_prefix && typeof config.css_prefix !== 'string') {
    warnings.push('"css_prefix" should be a string. Using default "icon-".');
  }

  return { valid: errors.length === 0, errors, warnings };
}
