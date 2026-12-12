rmdir /s /q "./src/shared/services/gen"
call npx swagger-typescript-api generate --path ./docs/swagger.yaml --output ./src/shared/services/gen --modular --module-name-first-tag --axios --single-http-client --unwrap-response-data
pause

::call npx openapi-typescript-codegen --input ./docs/swagger.yaml --output ./src/api --client axios --useOptions --useUnionTypes 
::--request ./src/utils/http_request.ts