import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
import { defineConfig } from "eslint/config";
export default defineConfig([
  { ignores: [".github/modernize/.runtime/**"] },
  ...next,
  ...ts,
  { rules: { "@next/next/no-img-element": "off" } },
]);
