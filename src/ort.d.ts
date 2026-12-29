// The browser-only build of onnxruntime ships without its own types; they are the same as the main ones.
declare module 'onnxruntime-web/wasm' {
  export * from 'onnxruntime-common';
}
