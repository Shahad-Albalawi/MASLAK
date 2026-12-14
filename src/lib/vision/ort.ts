// onnxruntime-web, loaded once. The wasm files come from the CDN at the same version as the npm package.
const ORT_VERSION = "1.31.1";

export async function loadOrt() {
  const ort = await import("onnxruntime-web/wasm");
  ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
  ort.env.wasm.numThreads = 1; // threads need cross-origin isolation headers
  return ort;
}
