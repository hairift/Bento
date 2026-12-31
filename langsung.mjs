export { transfer as salin } from "./rentang.mjs";
export function langsung(url) {
  return /\.(png|jpe?g|webp|pdf)$/i.test(new URL(url).pathname);
}
