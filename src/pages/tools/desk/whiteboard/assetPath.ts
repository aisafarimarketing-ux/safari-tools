// Must run before Excalidraw loads: tells it to take its fonts from our own site, not a CDN.
(window as unknown as { EXCALIDRAW_ASSET_PATH: string }).EXCALIDRAW_ASSET_PATH = '/vendor/excalidraw/';
export {};
