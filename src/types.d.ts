declare module 'svgicons2svgfont' {
  import { Transform } from 'stream';

  interface SVGIcons2SVGFontStreamOptions {
    fontName?: string;
    normalize?: boolean;
    fontHeight?: number;
    round?: number;
    descent?: number;
    ascent?: number;
    fixedWidth?: boolean;
    centerHorizontally?: boolean;
    metadata?: string;
    log?: (msg: string) => void;
  }

  class SVGIcons2SVGFontStream extends Transform {
    constructor(options?: SVGIcons2SVGFontStreamOptions);
  }

  export = SVGIcons2SVGFontStream;
}

declare module 'svg2ttf' {
  interface Svg2TtfOptions {
    copyright?: string;
    description?: string;
    ts?: number;
    url?: string;
    version?: string;
  }

  interface TtfResult {
    buffer: ArrayBuffer;
  }

  function svg2ttf(svgFontString: string, options?: Svg2TtfOptions): TtfResult;
  export = svg2ttf;
}
