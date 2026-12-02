// Optional capability detection; intentionally no external native imports.
export function detectCapacitor(){try{const c=globalThis.Capacitor;return{available:!!c,isNative:!!c?.isNativePlatform?.(),platform:c?.getPlatform?.()||'web'}}catch{return{available:false,isNative:false,platform:'web'}}}
