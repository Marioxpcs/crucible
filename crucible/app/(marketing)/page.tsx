/**
 * DELETE THIS FILE.
 * The root "/" route must be served by exactly one page.
 * This file (app/(marketing)/page.tsx) conflicts with app/page.tsx.
 * Remove this file so app/page.tsx exclusively handles "/".
 */
// Temporary re-export to avoid a missing-default-export error during dev.
// Once deleted, app/page.tsx takes over.
export { default } from "@/app/page";
