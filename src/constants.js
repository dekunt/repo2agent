export const GENERATED_FILES = [
  "CLAUDE.md",
  "AGENTS.md",
  ".github/copilot-instructions.md",
  "docs/ARCHITECTURE.md",
  ".ai/manifest.json",
  ".ai/score.json",
  ".ai/README_BADGE.md"
];

export const SKIP_DIRS = new Set([
  ".git",
  ".idea",
  ".next",
  ".turbo",
  ".yarn",
  "build",
  "coverage",
  "dist",
  "node_modules",
  "target",
  "vendor"
]);

export const LANGUAGE_BY_EXTENSION = new Map([
  [".cjs", "JavaScript"],
  [".cpp", "C++"],
  [".cs", "C#"],
  [".css", "CSS"],
  [".go", "Go"],
  [".java", "Java"],
  [".js", "JavaScript"],
  [".jsx", "JavaScript"],
  [".kt", "Kotlin"],
  [".md", "Markdown"],
  [".mjs", "JavaScript"],
  [".php", "PHP"],
  [".py", "Python"],
  [".rb", "Ruby"],
  [".rs", "Rust"],
  [".sh", "Shell"],
  [".sql", "SQL"],
  [".svelte", "Svelte"],
  [".swift", "Swift"],
  [".ts", "TypeScript"],
  [".tsx", "TypeScript"],
  [".vue", "Vue"]
]);

export const DIRECTORY_HINTS = [
  "src",
  "app",
  "apps",
  "api",
  "packages",
  "services",
  "components",
  "lib",
  "server",
  "worker",
  "docs",
  "scripts",
  "test",
  "tests"
];

export const PACKAGE_FRAMEWORK_HINTS = [
  ["next", "Next.js"],
  ["react", "React"],
  ["vue", "Vue"],
  ["svelte", "Svelte"],
  ["astro", "Astro"],
  ["vite", "Vite"],
  ["nuxt", "Nuxt"],
  ["remix", "Remix"],
  ["express", "Express"],
  ["fastify", "Fastify"],
  ["nestjs", "NestJS"],
  ["@nestjs/core", "NestJS"],
  ["hono", "Hono"],
  ["electron", "Electron"],
  ["tauri", "Tauri"]
];

export const PYTHON_FRAMEWORK_HINTS = [
  ["fastapi", "FastAPI"],
  ["flask", "Flask"],
  ["django", "Django"],
  ["streamlit", "Streamlit"]
];

export const RUST_FRAMEWORK_HINTS = [
  ["axum", "Axum"],
  ["actix-web", "Actix Web"],
  ["tokio", "Tokio"]
];

export const GO_FRAMEWORK_HINTS = [
  ["github.com/gin-gonic/gin", "Gin"],
  ["github.com/gofiber/fiber", "Fiber"]
];
