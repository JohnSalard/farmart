/**
 * Client-only entry for Swagger UI, loaded by `ApiReference` through `next/dynamic`.
 *
 * Turbopack workaround: swagger-client imports element classes such as `OpenApi3_1Element` from the
 * apidom namespace packages. Turbopack follows those re-exports straight to the class modules and skips
 * each package's `refractor/registration.mjs`, the side-effect module that attaches `.refract` to the
 * classes. Swagger UI then fails on OpenAPI 3.1 specs with "OpenApi3_1Element.refract is not a function".
 * Importing the registration modules here makes sure they run. They aren't in the packages' `exports`,
 * hence the relative paths.
 */
import "../../../node_modules/@swagger-api/apidom-ns-json-schema-2020-12/src/refractor/registration.mjs";
import "../../../node_modules/@swagger-api/apidom-ns-openapi-3-1/src/refractor/registration.mjs";
import "../../../node_modules/@swagger-api/apidom-ns-openapi-3-2/src/refractor/registration.mjs";

export { default } from "swagger-ui-react";
