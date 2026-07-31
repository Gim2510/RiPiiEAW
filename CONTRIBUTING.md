# Contributing to RiPiiEAW

Thank you for your interest in contributing to RiPiiEAW! This document provides guidelines and information for contributors.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.

## How to Contribute

### Reporting Bugs

1. Check existing issues first
2. Use the bug report template
3. Include:
   - Clear description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Python version, etc.)
   - Log output if available

### Suggesting Features

1. Check existing issues and discussions
2. Open a feature request issue
3. Describe the use case and benefits
4. Provide examples if possible

### Contributing Code

#### Development Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/RiPiiEAW.git
   cd RiPiiEAW
   ```
3. Create a branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
4. Make your changes
5. Test thoroughly
6. Commit with clear messages
7. Push and create a Pull Request

#### Code Style

- **TypeScript**: Follow existing patterns in `tools/`
- **Python**: Follow PEP 8, use type hints
- **Markdown**: Use consistent formatting
- **Comments**: Write clear, concise comments in English or Italian

#### Testing

Before submitting:

1. Test the custom tools:
   ```
   @tool rizzo-pii_status
   @tool rizzo-pii_anonymize text="Test: nome@example.com"
   ```

2. Test the skill:
   ```
   @skill ripii-eaw
   ```

3. Verify privacy boundaries:
   - No real data in LLM context
   - Dictionary stays local
   - Restored data goes to file only

### Documentation

Help improve documentation:

- Fix typos or unclear explanations
- Add examples
- Translate to other languages
- Create tutorials

### Examples

Share your use cases:

1. Create a new file in `examples/`
2. Use only **fictitious data** (never real personal data)
3. Include:
   - Description of the scenario
   - Step-by-step workflow
   - Expected output

## Pull Request Process

1. Update documentation if needed
2. Add tests if applicable
3. Ensure all tests pass
4. Update CHANGELOG.md if applicable
5. Wait for review
6. Address feedback
7. Merge after approval

## Review Criteria

Pull requests are reviewed for:

- **Privacy**: No real PII in code or examples
- **Functionality**: Code works as described
- **Security**: Privacy boundaries maintained
- **Documentation**: Clear and complete
- **Testing**: Adequate test coverage
- **Style**: Consistent with project conventions

## Important: Privacy in Contributions

**NEVER commit real personal data to the repository.**

### What to Avoid

- Real names, addresses, phone numbers
- Real tax codes (CF), VAT numbers (P.IVA)
- Real IBANs, credit card numbers
- Real email addresses
- Real document scans

### What to Use Instead

- Fictitious examples: "Nome Cognome", "ABCXYZ80A01H501Z"
- Test data generators
- Placeholder values
- Synthetic data

### Example

**BAD** (real data):
```
Mario Rossi, CF: RSSMRA85H12F205Z, IBAN: IT60X0542811101000000123456
```

**GOOD** (fictitious data):
```
Nome Cognome, CF: NMECGN80A01H501Z, IBAN: IT99X0123456789012345678901
```

## Development Guidelines

### Custom Tools

When modifying `tools/rizzo-pii.ts`:

1. Maintain privacy guarantees
2. Never return mapping to model
3. Save real data to files only
4. Add error handling
5. Document new tools

### Python Scripts

When modifying scripts:

1. Use UTF-8 encoding
2. Handle errors gracefully
3. Document functions
4. Add type hints
5. Test with various inputs

### Skill

When modifying the skill:

1. Maintain workflow clarity
2. Document each step
3. Provide clear instructions
4. Test end-to-end workflow

## Testing

### Manual Testing

```bash
# Test anonymization
python scripts/anonymize_pdf.py test.pdf output/

# Test restoration
python scripts/restore_report.py input.md dict.json output.md

# Test custom tools
opencode
@tool rizzo-pii_status
```

### Automated Testing

```bash
# Run Python tests
python -m pytest tests/

# Run TypeScript tests
cd tools && bun test
```

## Questions?

- Open a discussion on GitHub
- Check existing documentation
- Review closed issues

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Recognition

Contributors are acknowledged in:

- README.md contributors section
- Release notes
- Project documentation

Thank you for contributing to RiPiiEAW!
