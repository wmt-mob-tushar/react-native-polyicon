# Contributing to React Native Polyicon

Thank you for your interest in contributing! This guide will help you get started.

## Getting Started

### Prerequisites

- Node.js >= 16.0.0
- npm or yarn
- Git

### Setup

1. Fork the repository on GitHub: https://github.com/wmt-mob-tushar/react-native-polyicon

2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/react-native-polyicon.git
   cd react-native-polyicon
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Build the project:
   ```bash
   npm run build
   ```

5. Test the CLI:
   ```bash
   node bin/cli.js --help
   node bin/cli.js generate --verbose
   ```

## Project Structure

```
react-native-polyicon/
├── bin/cli.js                  # CLI entry point
├── src/
│   ├── cli/                    # CLI commands (init, generate)
│   ├── config/                 # YAML config loader & validator
│   ├── generator/              # Core generation pipeline
│   │   ├── svg-loader.ts       # Load & validate SVG files
│   │   ├── font-generator.ts   # SVG -> TTF font conversion
│   │   ├── config-generator.ts # Fontello config.json generation
│   │   ├── component-generator.ts # React Native component generation
│   │   └── index.ts            # Pipeline orchestrator
│   └── utils/                  # Logger, file utilities
├── assets/icons/svg/           # Example SVG icons
├── react-native-polyicon.yaml  # Example configuration
└── package.json
```

## Development Workflow

### Making Changes

1. Create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes in the `src/` directory.

3. Rebuild:
   ```bash
   npm run build
   ```

4. Test your changes:
   ```bash
   node bin/cli.js generate --verbose
   ```

### Code Style

- Written in TypeScript with strict mode enabled
- Follow existing patterns in the codebase
- Keep functions focused and well-named
- Add JSDoc comments for public APIs

## How to Contribute

### Reporting Bugs

- Open an issue at https://github.com/wmt-mob-tushar/react-native-polyicon/issues
- Include steps to reproduce, expected behavior, and actual behavior
- Include your Node.js version and OS

### Suggesting Features

- Open an issue with the "feature request" label
- Describe the use case and why it would be valuable

### Submitting Pull Requests

1. Fork the repo and create your branch from `main`
2. Make your changes
3. Ensure the build passes: `npm run build`
4. Test with example SVGs: `node bin/cli.js generate --verbose`
5. Write a clear PR description explaining what and why
6. Submit the PR

### Areas for Contribution

- Adding support for more SVG shape elements
- Improving SVG path extraction and optimization
- Adding IcoMoon format support
- Better error messages and validation
- Documentation improvements
- Adding unit tests
- Performance improvements

## Release Process

Releases are automated via GitHub Actions. When a commit is pushed to `main` with a bumped version in `package.json`, the CI/CD pipeline automatically publishes to npm.

To bump the version:
```bash
npm version patch   # 1.0.0 -> 1.0.1
npm version minor   # 1.0.0 -> 1.1.0
npm version major   # 1.0.0 -> 2.0.0
```

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
