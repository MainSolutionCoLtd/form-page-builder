// Vite's `?raw` import, so tests can read the README without Node typings.
declare module "*?raw" {
  const text: string;
  export default text;
}
