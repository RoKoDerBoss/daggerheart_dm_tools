# Documentation Guidelines

This document establishes clear guidelines for creating and maintaining documentation in the Daggerheart DM Tools project.

## 📂 Documentation Organization

### Required Structure

**ALL documentation files (.md) MUST be placed in the `docs/` directory.**

### Directory Structure

```
docs/
├── README.md                    # Main documentation index
├── development/                 # Development guides and architecture
│   ├── getting-started.md
│   ├── architecture.md
│   ├── component-system.md
│   ├── tool-development.md
│   └── utilities.md
├── game-systems/               # Game mechanics and data structures
│   ├── dice-system.md
│   ├── data-structures.md
│   └── [game-related docs]
├── deployment/                 # Build and deployment instructions
│   └── netlify.md
├── reports/                    # Analysis and validation reports
│   ├── shadcn-refactor/
│   └── accessibility/
└── project-management/         # Feature ideas and planning
    └── feature-ideas.md
```

## 🚫 Prohibited Locations

**NEVER create .md files in these locations:**
- Root directory (except README.md, CLAUDE.md, LICENSE)
- Source code directories (`src/`, `src/components/`, etc.)
- Build directories (`out/`, `dist/`, etc.)
- Configuration directories (`.next/`, `node_modules/`, etc.)
- Any scattered locations

## 📋 Documentation Categories

### 1. Development Documentation (`docs/development/`)
- **Getting Started Guide** - Setup and development workflow
- **Architecture Overview** - System design and patterns
- **Component System** - Component usage and patterns
- **Tool Development** - Adding new tools to the system
- **Utilities** - Helper functions and utilities
- **API References** - Technical API documentation
- **Testing Guides** - Testing strategies and patterns

### 2. Game Systems Documentation (`docs/game-systems/`)
- **Dice System** - Dice rolling mechanics and implementation
- **Data Structures** - Game data organization and usage
- **Game Rules** - Implementation of Daggerheart rules
- **API References** - Game-specific API documentation

### 3. Deployment Documentation (`docs/deployment/`)
- **Build Process** - How to build the application
- **Netlify Deployment** - Deployment instructions
- **Environment Setup** - Environment configuration
- **Performance Optimization** - Build optimization guides

### 4. Reports and Analysis (`docs/reports/`)
- **Refactoring Reports** - Code improvement documentation
- **Accessibility Audits** - Accessibility compliance reports
- **Performance Analysis** - Performance testing results
- **Security Reviews** - Security assessment reports

### 5. Project Management (`docs/project-management/`)
- **Feature Ideas** - Future feature concepts
- **Planning Documents** - Project planning and roadmaps
- **Meeting Notes** - Important project discussions
- **Design Decisions** - Architecture decision records

## ✅ Documentation Best Practices

### 1. File Naming
- Use kebab-case for filenames: `getting-started.md`
- Be descriptive: `dice-system-api-reference.md`
- Include version if applicable: `migration-guide-v2.md`

### 2. Structure and Format
- Start with a clear H1 title
- Use consistent heading hierarchy (H1 → H2 → H3)
- Include a table of contents for long documents
- Use code blocks with proper language syntax highlighting
- Include examples and usage patterns

### 3. Content Guidelines
- Write for your target audience (developers, users, etc.)
- Be concise but comprehensive
- Use bullet points and numbered lists for clarity
- Include links to related documentation
- Keep content up-to-date with code changes

### 4. Cross-References
- Use relative links within documentation: `[Architecture](./architecture.md)`
- Link to specific sections: `[Component System](./component-system.md#styling)`
- Reference external resources with full URLs
- Keep internal links working when files are moved

## 📝 Adding New Documentation

### Step 1: Determine Category
Choose the appropriate directory based on content type:
- Technical/development → `docs/development/`
- Game mechanics → `docs/game-systems/`
- Deployment → `docs/deployment/`
- Analysis/reports → `docs/reports/`
- Planning → `docs/project-management/`

### Step 2: Create the Document
1. Create the `.md` file in the appropriate directory
2. Follow the naming conventions
3. Use the standard document structure
4. Include relevant examples and code blocks

### Step 3: Update Navigation
1. Add the new document to `docs/README.md`
2. Update any relevant cross-references
3. Ensure the document is discoverable

### Step 4: Review and Validate
1. Check that all links work correctly
2. Verify the content is accurate and complete
3. Ensure it follows the style guidelines
4. Test any code examples provided

## 🔄 Maintaining Documentation

### Regular Updates
- Update documentation when code changes
- Review and refresh content quarterly
- Fix broken links and outdated information
- Archive obsolete documentation

### Version Control
- Commit documentation changes with code changes
- Use descriptive commit messages for doc updates
- Create pull requests for major documentation changes
- Tag documentation versions with releases

### Quality Assurance
- Spell-check and grammar-check all content
- Ensure technical accuracy
- Validate all code examples
- Test all links and references

## 🛠️ Tools and Automation

### Markdown Linting
- Use consistent markdown formatting
- Follow project-specific markdown rules
- Validate markdown syntax

### Link Checking
- Regularly validate internal links
- Check external links for availability
- Update broken or moved links

### Documentation Generation
- Use tools to generate API documentation from code
- Automate documentation builds when possible
- Maintain documentation alongside code

## 📋 Enforcement

### .cursorrules Integration
The project's `.cursorrules` file enforces these guidelines:
- Prevents creation of .md files outside docs/
- Requires proper directory structure
- Mandates documentation index updates

### Code Review Process
- All documentation changes require review
- Reviewers must verify proper organization
- Check for compliance with these guidelines

### Automated Checks
- CI/CD pipeline validates documentation structure
- Automated link checking in builds
- Documentation completeness checks

## 🚨 Common Mistakes to Avoid

1. **Creating README files in source directories** - Use docs/ structure instead
2. **Scattered documentation** - Keep all docs in centralized location
3. **Broken internal links** - Always use relative paths correctly
4. **Outdated information** - Keep docs synchronized with code
5. **Missing navigation** - Update docs/README.md when adding new docs
6. **Inconsistent formatting** - Follow established patterns
7. **Overly technical language** - Write for your audience
8. **Missing examples** - Include practical usage examples

## 📞 Getting Help

If you're unsure about documentation organization:
1. Review existing documentation patterns
2. Check the docs/README.md structure
3. Follow the category guidelines above
4. Ask for guidance in code reviews

Remember: **Good documentation is as important as good code!** 📚