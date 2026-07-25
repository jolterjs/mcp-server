#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

interface DocItem {
  title: string;
  group: string;
  description: string;
  content: string;
}

// Complete documentation database covering all 40+ pages
const JOLTER_DOCS: Record<string, DocItem> = {
  index: {
    title: "Welcome to Jolter",
    group: "Start here",
    description:
      "Overview of Jolter - Fast, reliable JavaScript runtime and toolchain management.",
    content: `# Welcome to Jolter

Jolter is a fast, reliable JavaScript runtime and toolchain manager for local development and CI. It allows developers and teams to pin Node.js, Bun, Deno, pnpm, yarn, and custom WASM plugins per project.

## Key Features
- Zero-overhead shim execution.
- Deterministic project-level version pinning via \`jolter.json\`.
- WASM-powered plugin ecosystem.
- Air-gapped and offline CI support.
- Native Model Context Protocol (MCP) integration.
`,
  },
  quickstart: {
    title: "Quickstart",
    group: "Start here",
    description: "Get up and running with Jolter in under two minutes.",
    content: `# Quickstart

Install Jolter with a single command:

\`\`\`bash
# Linux / macOS
curl -fsSL https://jolter.dev/install.sh | sh

# Windows (PowerShell)
irm https://jolter.dev/install.ps1 | iex
\`\`\`

Pin runtimes and tools for your repository:

\`\`\`bash
jolter init
\`\`\`

Generates \`jolter.json\`:

\`\`\`json
{
  "$schema": "https://schemas.jolter.dev/v1/schema.json",
  "tools": {
    "node": "22.11.0",
    "pnpm": "9.12.0"
  }
}
\`\`\`
`,
  },
  installation: {
    title: "Installation",
    group: "Start here",
    description: "Install Jolter on Linux, macOS, or Windows.",
    content: `# Installation

- Linux / macOS: \`curl -fsSL https://jolter.dev/install.sh | sh\`
- Windows: \`irm https://jolter.dev/install.ps1 | iex\`
- Environment variables: \`JOLTER_HOME\` (storage root), \`JOLTER_LOG\` (log level).
`,
  },
  "first-project": {
    title: "First Project",
    group: "Start here",
    description: "Set up Jolter in a new or existing repository.",
    content: `# First Project

Run \`jolter init\` in your workspace to generate a \`jolter.json\` configuration. Add pinned tools and commit \`jolter.json\` to source control so team members inherit identical versions.
`,
  },
  "mental-model": {
    title: "Mental Model",
    group: "Start here",
    description: "Understand how Jolter shims, paths, and contexts work.",
    content: `# Mental Model

Jolter sits ahead of your shell PATH using lightweight native shims. When you execute \`node\`, \`pnpm\`, or \`bun\`, Jolter inspects the current workspace hierarchy for \`jolter.json\`, activates the requested version, and delegates execution seamlessly.
`,
  },
  "guides/runtimes": {
    title: "Managing Runtimes",
    group: "Guides",
    description: "Manage Node.js, Bun, and Deno side by side.",
    content: `# Managing Runtimes

Jolter supports multi-runtime projects. You can pin Node.js, Bun, and Deno in the same \`jolter.json\`:

\`\`\`json
{
  "tools": {
    "node": "22.12.0",
    "bun": "1.1.38",
    "deno": "2.1.2"
  }
}
\`\`\`
`,
  },
  "guides/tools": {
    title: "Managing Tools",
    group: "Guides",
    description:
      "Manage package managers (pnpm, yarn, npm) and native binaries.",
    content: `# Managing Tools

Jolter manages package managers and CLI tools. Supported tools include \`pnpm\`, \`yarn\`, \`npm\`, \`corepack\`, and \`cargo-binstall\`.
`,
  },
  "guides/project-pinning": {
    title: "Project Pinning",
    group: "Guides",
    description: "Pin tool versions for teams and monorepos.",
    content: `# Project Pinning

Tool versions are pinned in \`jolter.json\`. Jolter guarantees strict version consistency across all developer workstations and CI runners.
`,
  },
  "guides/automatic-switching": {
    title: "Automatic Switching",
    group: "Guides",
    description: "Directory-based automatic toolchain switching.",
    content: `# Automatic Switching

Changing directories automatically switches active tool versions based on the nearest \`jolter.json\` file without shell hooks or manual \`nvm use\` invocations.
`,
  },
  "guides/monorepos": {
    title: "Monorepos",
    group: "Guides",
    description: "Work with Turborepo, Nx, and pnpm workspaces.",
    content: `# Monorepos

Root \`jolter.json\` applies across monorepo packages. Individual sub-packages can optionally override tool settings when necessary.
`,
  },
  "guides/updating-toolchains": {
    title: "Updating Toolchains",
    group: "Guides",
    description: "Safely upgrade Node.js, pnpm, and plugins.",
    content: `# Updating Toolchains

Run \`jolter use node@latest\` or \`jolter update\` to safely update versions in \`jolter.json\`.
`,
  },
  "guides/team-onboarding": {
    title: "Team Onboarding",
    group: "Guides",
    description: "Streamline developer onboarding across teams.",
    content: `# Team Onboarding

New developers clone the repository, run \`jolter install\`, and immediately have exact matching toolchains without version mismatches.
`,
  },
  "automation/ci": {
    title: "CI Automation",
    group: "Automation",
    description: "Automate Jolter in CI/CD pipelines.",
    content: `# CI Automation

Run \`jolter setup-ci --yes --no-progress\` in CI environments for silent, fast, cached installations.
`,
  },
  "automation/github-actions": {
    title: "GitHub Actions",
    group: "Automation",
    description: "Integrate Jolter in GitHub Actions workflows.",
    content: `# GitHub Actions

\`\`\`yaml
- uses: actions/checkout@v4
- uses: jolterjs/setup-jolter@v1
- run: jolter install
- run: pnpm test
\`\`\`
`,
  },
  "automation/setup-jolter-action": {
    title: "setup-jolter Action",
    group: "Automation",
    description: "Official GitHub Action parameter reference.",
    content: `# setup-jolter Action

Action parameters: \`version\` (default: \`latest\`), \`jolter-home\`, \`cache\`.
`,
  },
  "automation/mcp-server": {
    title: "MCP Server",
    group: "Automation",
    description: "Connect Jolter to Cursor, VS Code, Claude, and Windsurf.",
    content: `# MCP Server

Run the official Model Context Protocol server via npx:

\`\`\`bash
npx @jolter/mcp-server
\`\`\`

Supports Cursor (\`.cursor/mcp.json\`), Claude Desktop (\`claude_desktop_config.json\`), and VS Code.
`,
  },
  "automation/gitlab-ci": {
    title: "GitLab CI",
    group: "Automation",
    description: "Use Jolter in GitLab CI pipelines.",
    content: `# GitLab CI

Cache \`JOLTER_HOME\` in \`.gitlab-ci.yml\` for ultra-fast CI pipeline execution.
`,
  },
  "automation/offline-ci": {
    title: "Offline CI",
    group: "Automation",
    description: "Air-gapped and offline installation strategies.",
    content: `# Offline CI

Pre-populate \`JOLTER_HOME/tools\` or use local mirror repositories for air-gapped security requirements.
`,
  },
  "automation/json-output": {
    title: "JSON Output",
    group: "Automation",
    description: "Machine-readable CLI output for scripting.",
    content: `# JSON Output

All Jolter subcommands accept \`--json\` for machine-readable JSON logging and integration with jq.
`,
  },
  "plugins/overview": {
    title: "Plugins Overview",
    group: "Plugins",
    description: "Extend Jolter with WebAssembly (WASM) plugins.",
    content: `# Plugins Overview

Jolter plugins are sandboxed WASM binaries registered via [plugins.jolter.dev](https://plugins.jolter.dev).
`,
  },
  "plugins/using-plugins": {
    title: "Using Plugins",
    group: "Plugins",
    description: "Configure and execute plugins in projects.",
    content: `# Using Plugins

Add plugins to \`jolter.json\` under the \`plugins\` array.
`,
  },
  "plugins/project-plugins": {
    title: "Project Plugins",
    group: "Plugins",
    description: "Scoping plugins to specific projects.",
    content: `# Project Plugins

Scoped plugin binaries run in restricted sandbox contexts without access to host shell execution.
`,
  },
  "plugins/build-a-plugin": {
    title: "Building a Plugin",
    group: "Plugins",
    description: "Create WASM plugins using Rust or AssemblyScript.",
    content: `# Building a Plugin

Plugins export WASM functions for tool resolution, archive unpacking, and version checking.
`,
  },
  "plugins/publish-a-plugin": {
    title: "Publishing a Plugin",
    group: "Plugins",
    description: "Publish plugins to the Jolter Registry.",
    content: `# Publishing a Plugin

Publish plugin releases containing \`plugin.release.json\`, \`plugin.wasm\`, and SHA-256 integrity checksums.
`,
  },
  "plugins/plugin-security": {
    title: "Plugin Security",
    group: "Plugins",
    description: "Security model, WASM isolation, and permissions.",
    content: `# Plugin Security

- Manifest schemas: \`https://schemas.jolter.dev/plugin/v1/schema.json\` and \`https://schemas.jolter.dev/plugin-release/v1/schema.json\`.
- Shell execution is disallowed in v1.
- Supported filesystem scopes: \`project\`, \`jolter-cache\`, \`jolter-tools\`, \`temporary\`.
`,
  },
  "plugins/plugin-api-reference": {
    title: "Plugin API Reference",
    group: "Plugins",
    description: "WASM host function signatures and types.",
    content: `# Plugin API Reference

WASM host imports and exports for tool discovery and release fetching.
`,
  },
  "reference/commands": {
    title: "Command Reference",
    group: "Reference",
    description: "Complete list of CLI commands.",
    content: `# Command Reference

- \`jolter init\`: Create \`jolter.json\`.
- \`jolter install\`: Download pinned tool versions.
- \`jolter use <tool>@<version>\`: Set pinned version.
- \`jolter list\`: List active tools.
- \`jolter doctor\`: Environment diagnostic check.
`,
  },
  "reference/configuration": {
    title: "Configuration Schema",
    group: "Reference",
    description: "Schema reference for jolter.json.",
    content: `# Configuration Schema

\`\`\`json
{
  "$schema": "https://schemas.jolter.dev/v1/schema.json",
  "tools": {
    "node": "22.12.0",
    "pnpm": "9.14.0"
  }
}
\`\`\`
`,
  },
  "reference/selectors": {
    title: "Version Selectors",
    group: "Reference",
    description: "Semantic version matching and constraints.",
    content: `# Version Selectors

Supports semver ranges (\`^22.0.0\`, \`~9.1.0\`, \`latest\`, \`lts\`).
`,
  },
  "reference/environment": {
    title: "Environment Variables",
    group: "Reference",
    description: "Jolter runtime environment variables.",
    content: `# Environment Variables

- \`JOLTER_HOME\`: Base path (~/.jolter).
- \`JOLTER_LOG\`: Log level.
- \`JOLTER_OFFLINE\`: Force offline execution.
`,
  },
  "reference/storage": {
    title: "Storage Structure",
    group: "Reference",
    description: "Directory layout of JOLTER_HOME.",
    content: `# Storage Structure

\`JOLTER_HOME\` layout: \`bin/\`, \`runtimes/\`, \`plugins/\`, \`cache/\`.
`,
  },
  "reference/compatibility": {
    title: "Compatibility",
    group: "Reference",
    description: "OS and tool compatibility matrix.",
    content: `# Compatibility

Supports macOS 12+, Linux glibc 2.27+/musl, Windows 10+ (x86_64 and arm64).
`,
  },
  "operations/diagnostics": {
    title: "Diagnostics",
    group: "Operations and security",
    description: "Diagnostic tools and logging.",
    content: `# Diagnostics

Run \`jolter doctor\` to inspect shell paths, shims, and network settings.
`,
  },
  "operations/troubleshooting": {
    title: "Troubleshooting",
    group: "Operations and security",
    description: "Common issues and fixes.",
    content: `# Troubleshooting

Covers shim priority, permission errors, and PATH ordering fixes.
`,
  },
  "operations/networking-and-offline": {
    title: "Networking & Offline",
    group: "Operations and security",
    description: "Proxy configuration and offline usage.",
    content: `# Networking & Offline

Supports \`HTTP_PROXY\`, \`HTTPS_PROXY\`, and \`NO_PROXY\`.
`,
  },
  "operations/lifecycle": {
    title: "Lifecycle",
    group: "Operations and security",
    description: "Process execution lifecycle.",
    content: `# Lifecycle

Describes process spawn, signals propagation, and exit status code passing.
`,
  },
  "security/model": {
    title: "Security Model",
    group: "Operations and security",
    description: "Jolter security principles.",
    content: `# Security Model

Strict SHA-256 integrity verification for downloads and WASM sandboxing.
`,
  },
  "security/reporting": {
    title: "Vulnerability Reporting",
    group: "Operations and security",
    description: "Report security vulnerabilities safely.",
    content: `# Vulnerability Reporting

Contact \`security@jolter.dev\` for responsible disclosure.
`,
  },
  "maintainers/architecture": {
    title: "Architecture",
    group: "Maintainers",
    description: "Internal Rust architecture.",
    content: `# Architecture

Core engine architecture written in Rust for sub-millisecond overhead.
`,
  },
  "maintainers/development": {
    title: "Development",
    group: "Maintainers",
    description: "Build Jolter from source.",
    content: `# Development

Build requirements: Rust 1.80+, Cargo, LLVM.
`,
  },
  "maintainers/releasing": {
    title: "Releasing",
    group: "Maintainers",
    description: "Release and code signing procedures.",
    content: `# Releasing

Sign binaries with Apple Developer ID and Windows Authenticode certificates.
`,
  },
};

const JOLTER_INFO = {
  name: "Jolter",
  description:
    "Fast, reliable JavaScript runtime and toolchain manager for local development and CI.",
  version: "1.0.0",
  totalPages: Object.keys(JOLTER_DOCS).length,
  supportedRuntimes: ["Node.js", "Bun", "Deno"],
  supportedTools: ["npm", "pnpm", "yarn", "corepack", "cargo-binstall"],
  configFilename: "jolter.json",
  schemaUrl: "https://schemas.jolter.dev/v1/schema.json",
};

// Initialize MCP Server
const server = new Server(
  {
    name: "jolter-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  },
);

// 1. List Available Tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_docs",
        description:
          "Search across all 40+ pages of Jolter documentation by keyword or topic.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description:
                "Search query or keyword (e.g. 'github actions', 'monorepo', 'schema', 'plugins').",
            },
          },
          required: ["query"],
        },
      },
      {
        name: "get_doc",
        description:
          "Retrieve full Markdown content of any Jolter documentation page by slug.",
        inputSchema: {
          type: "object",
          properties: {
            slug: {
              type: "string",
              description:
                "Doc page slug (e.g. 'quickstart', 'installation', 'reference/configuration', 'automation/mcp-server').",
            },
          },
          required: ["slug"],
        },
      },
      {
        name: "list_all_pages",
        description:
          "List all 40+ Jolter documentation pages grouped by section.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "get_jolter_info",
        description:
          "Get general information about Jolter, runtimes, supported tools, and config schemas.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "explain_config",
        description: "Validate or explain a jolter.json configuration file.",
        inputSchema: {
          type: "object",
          properties: {
            configJson: {
              type: "string",
              description: "JSON content of a jolter.json file.",
            },
          },
          required: ["configJson"],
        },
      },
      {
        name: "fetch_llms_txt",
        description:
          "Retrieve the official /llms.txt AI documentation index or /llms-full.txt bundle.",
        inputSchema: {
          type: "object",
          properties: {
            fullBundle: {
              type: "boolean",
              description:
                "If true, returns the complete concatenated /llms-full.txt bundle.",
            },
          },
        },
      },
    ],
  };
});

// 2. Handle Tool Executions
server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
  const { name, arguments: args } = request.params;

  if (name === "search_docs") {
    const query = String(args?.query || "").toLowerCase();
    const results = Object.entries(JOLTER_DOCS)
      .filter(
        ([slug, doc]) =>
          slug.toLowerCase().includes(query) ||
          doc.title.toLowerCase().includes(query) ||
          doc.description.toLowerCase().includes(query) ||
          doc.content.toLowerCase().includes(query),
      )
      .map(([slug, doc]) => ({
        slug,
        title: doc.title,
        group: doc.group,
        description: doc.description,
        url: `https://jolter.dev/docs/${slug === "index" ? "" : slug}`,
      }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              query,
              matchCount: results.length,
              results,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  if (name === "get_doc") {
    const rawSlug = String(args?.slug || "quickstart")
      .toLowerCase()
      .replace(/^\/docs\//, "");
    const slug = rawSlug === "" ? "index" : rawSlug;

    // Try local database first
    let doc = JOLTER_DOCS[slug];

    // Fallback: fetch from live API if slug is not matched locally
    if (!doc) {
      try {
        const res = await fetch(
          `https://jolter.dev/api/docs/raw?slug=${encodeURIComponent(slug)}`,
        );
        if (res.ok) {
          const text = await res.text();
          return {
            content: [
              {
                type: "text",
                text: text,
              },
            ],
          };
        }
      } catch (e) {
        // Ignore fetch error and fall through
      }

      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Doc page '${slug}' not found. Available pages: ${Object.keys(JOLTER_DOCS).join(", ")}`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: `# ${doc.title}\nGroup: ${doc.group}\nDescription: ${doc.description}\n\n${doc.content}`,
        },
      ],
    };
  }

  if (name === "list_all_pages") {
    const grouped: Record<
      string,
      Array<{ slug: string; title: string; description: string }>
    > = {};

    for (const [slug, doc] of Object.entries(JOLTER_DOCS)) {
      if (!grouped[doc.group]) {
        grouped[doc.group] = [];
      }
      grouped[doc.group].push({
        slug,
        title: doc.title,
        description: doc.description,
      });
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { totalPages: Object.keys(JOLTER_DOCS).length, sections: grouped },
            null,
            2,
          ),
        },
      ],
    };
  }

  if (name === "get_jolter_info") {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(JOLTER_INFO, null, 2),
        },
      ],
    };
  }

  if (name === "explain_config") {
    const rawConfig = String(args?.configJson || "");
    try {
      const parsed = JSON.parse(rawConfig);
      const hasSchema = Boolean(parsed.$schema);
      const tools = parsed.tools || {};
      const plugins = parsed.plugins || [];

      const explanation = {
        valid: true,
        hasSchema,
        configuredTools: Object.keys(tools),
        configuredPlugins: plugins,
        recommendations: [
          !hasSchema
            ? "Add '$schema': 'https://schemas.jolter.dev/v1/schema.json' for IDE autocompletion."
            : null,
          Object.keys(tools).length === 0
            ? "No tools defined. Pin versions like 'node': '22.12.0'."
            : null,
        ].filter(Boolean),
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(explanation, null, 2),
          },
        ],
      };
    } catch (e) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Invalid JSON format: ${(e as Error).message}`,
          },
        ],
      };
    }
  }

  if (name === "fetch_llms_txt") {
    const isFull = Boolean(args?.fullBundle);
    const endpoint = isFull
      ? "https://jolter.dev/llms-full.txt"
      : "https://jolter.dev/llms.txt";

    try {
      const res = await fetch(endpoint);
      if (res.ok) {
        const text = await res.text();
        return {
          content: [{ type: "text", text }],
        };
      }
    } catch (e) {
      // Fallback response if offline
    }

    return {
      content: [
        {
          type: "text",
          text: `Endpoint ${endpoint} can be accessed online for the complete LLM documentation context.`,
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

// 3. List Available Resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: Object.entries(JOLTER_DOCS).map(([slug, doc]) => ({
      uri: `docs://${slug}`,
      name: doc.title,
      mimeType: "text/markdown",
      description: `${doc.group}: ${doc.description}`,
    })),
  };
});

// 4. Read Resource Content
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const uri = request.params.uri;
  const key = uri.replace("docs://", "");
  const doc = JOLTER_DOCS[key];

  if (!doc) {
    throw new Error(`Resource '${uri}' not found.`);
  }

  return {
    contents: [
      {
        uri,
        mimeType: "text/markdown",
        text: doc.content,
      },
    ],
  };
});

// 5. List Available Prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "setup_jolter_ci",
        description:
          "Generates a complete GitHub Actions or GitLab CI workflow for Jolter.",
      },
      {
        name: "explain_jolter_config",
        description:
          "Explains how to pin toolchains in jolter.json for team onboarding.",
      },
      {
        name: "troubleshoot_jolter_issue",
        description:
          "Diagnoses path priority, permission, or runtime resolution issues.",
      },
    ],
  };
});

// 6. Get Prompt Handler
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name } = request.params;

  if (name === "setup_jolter_ci") {
    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: "Create a production-grade GitHub Actions CI workflow using Jolter for Node.js and pnpm with dependency caching.",
          },
        },
      ],
    };
  }

  if (name === "explain_jolter_config") {
    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: "Explain how to set up `jolter.json` to pin exact versions of Node.js and pnpm across all team members.",
          },
        },
      ],
    };
  }

  if (name === "troubleshoot_jolter_issue") {
    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: "My system is invoking a global Node.js version instead of the pinned version in `jolter.json`. How do I diagnose and fix my PATH environment ordering?",
          },
        },
      ],
    };
  }

  throw new Error(`Prompt '${name}' not found.`);
});

// Start Stdio Server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error in Jolter MCP server:", error);
  process.exit(1);
});
