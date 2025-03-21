import Parser from "./parser.mjs";

function ParserAdapter() {
  const parser = new Parser();

  parser.startLoad = function () {
    this.onStartReload && this.onStartReload(parser);
  };

  parser.stopLoad = function () {
    this.rebuildLayers();
    this.onReloaded && this.onReloaded(this);
  };

  parser.clean = function () {
    // parser.resetManifest();
  };

  parser.checkAwaitedPackages = function () {
    return true;
  };

  parser.checkLoaded = function () {
    return true;
  };

  window.PPP3 = parser;

  return parser;
}

export default new ParserAdapter();
