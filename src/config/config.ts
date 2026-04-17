export interface PolyiconConfig {
  /** Icon set name — becomes the font family name */
  name: string;
  /** Custom component name (auto-derived from name if omitted) */
  component_name?: string;
  /** CSS prefix for icon names (default: "icon-") */
  css_prefix?: string;
  output: {
    /** Output .ttf font file path */
    font_file: string;
    /** Output Fontello config.json path */
    config_file: string;
    /** Output React Native Icon component path */
    component_file: string;
  };
  input: {
    /** Directory containing source SVG files */
    svg_dir: string;
  };
}

export const DEFAULT_CONFIG: PolyiconConfig = {
  name: 'AppIcons',
  css_prefix: 'icon-',
  output: {
    font_file: 'src/assets/fonts/app-icons.ttf',
    config_file: 'src/icons/config.json',
    component_file: 'src/icons/Icon.tsx',
  },
  input: {
    svg_dir: 'assets/icons/svg',
  },
};
