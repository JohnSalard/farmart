import { openApiSpec } from "../openapi";

/** The OpenAPI document as JSON. It reads only static catalog data, so it is prerendered at build time. */
export function GET() {
  return Response.json(openApiSpec);
}
