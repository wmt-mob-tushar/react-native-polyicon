import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { PolyiconConfig, DEFAULT_CONFIG } from './config';

const CONFIG_FILENAMES = [
  'react-native-polyicon.yaml',
  'react-native-polyicon.yml',
  'polyicon.yaml',
  'polyicon.yml',
];

export function findConfigFile(dir: string): string | null {
  for (const name of CONFIG_FILENAMES) {
    const filePath = path.resolve(dir, name);
    if (fs.existsSync(filePath)) {
      return filePath;
    }
  }
  return null;
}

export function loadConfig(configPath: string): PolyiconConfig {
  if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration file not found: ${configPath}`);
  }

  const content = fs.readFileSync(configPath, 'utf8');
  const raw = yaml.load(content) as Record<string, any>;

  if (!raw || typeof raw !== 'object') {
    throw new Error(`Invalid configuration file: ${configPath}`);
  }

  const config: PolyiconConfig = {
    name: raw.name || DEFAULT_CONFIG.name,
    component_name: raw.component_name,
    css_prefix: raw.css_prefix ?? DEFAULT_CONFIG.css_prefix,
    output: {
      font_file: raw.output?.font_file || DEFAULT_CONFIG.output.font_file,
      config_file: raw.output?.config_file || DEFAULT_CONFIG.output.config_file,
      component_file: raw.output?.component_file || DEFAULT_CONFIG.output.component_file,
    },
    input: {
      svg_dir: raw.input?.svg_dir || DEFAULT_CONFIG.input.svg_dir,
    },
  };

  return config;
}
