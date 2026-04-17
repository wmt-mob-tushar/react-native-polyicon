// react-native-polyicon
// Zero-config icon font generator for React Native

export { PolyiconConfig, DEFAULT_CONFIG } from './config/config';
export { findConfigFile, loadConfig } from './config/loader';
export { validateConfig } from './config/validator';
export { generate } from './generator';
export { loadSvgs, SvgIcon } from './generator/svg-loader';
export { generateFont, FontGlyph, FontResult } from './generator/font-generator';
export { generateFontelloConfig, FontelloConfig } from './generator/config-generator';
export { generateComponent } from './generator/component-generator';
export { autoLink } from './generator/auto-link';
