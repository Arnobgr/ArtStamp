# Contributing to ArtStamp Webapp

Thank you for your interest in contributing to the ArtStamp Webapp! We welcome contributions from everyone, whether it's reporting a bug, suggesting an enhancement, or submitting a pull request.

## How to Contribute

### Reporting Bugs

If you encounter a bug, please check the [Issues](https://github.com/arnobgr/artstamp/issues) to see if it has already been reported. If not, please open a new issue with the following details:

-   **Title:** A clear and concise description of the bug.
-   **Description:** Steps to reproduce the bug, expected behavior, and actual behavior.
-   **Environment:** Browser, OS, and any relevant details.
-   **Screenshots:** If applicable.

### Suggesting Enhancements

We love hearing your ideas! If you have a suggestion for a new feature or improvement, please open an issue and tag it as `enhancement`. Describe your idea in detail and explain why it would be valuable.

### Submitting Pull Requests

1.  **Fork the Repository:** Click the "Fork" button on the top right of the repository page.
2.  **Clone Your Fork:**
    ```bash
    git clone https://github.com/arnobgr/artstamp.git
    cd image-protection
    ```
3.  **Create a Branch:**
    ```bash
    git checkout -b feature/MyNewFeature
    ```
4.  **Make Your Changes:** Implement your feature or fix.
5.  **Test Your Changes:** Ensure that your changes work as expected and do not break existing functionality.
    -   Backend: `uvicorn main:app --reload`
    -   Frontend: `npm run dev`
6.  **Commit Your Changes:**
    ```bash
    git commit -m "Add MyNewFeature"
    ```
    *Please write clear and concise commit messages.*
7.  **Push to Your Fork:**
    ```bash
    git push origin feature/MyNewFeature
    ```
8.  **Open a Pull Request:** Go to the original repository and click "New Pull Request".

## Code Standards

### General
-   Keep code clean, readable, and well-commented where necessary.
-   Follow existing project structure and naming conventions.

### Backend (Python)
-   Follow **PEP 8** style guide.
-   Use type hints for all function signatures.
-   Ensure all new dependencies are added to `requirements.txt`.

### Frontend (React/TypeScript)
-   Use TypeScript for type safety.
-   Use functional components and hooks.
-   Follow Tailwind CSS utility class patterns.

## Development Setup

Refer to the `README.md` for detailed instructions on setting up the development environment.

## License

By contributing, you agree that your contributions will be licensed under the Apache License 2.0.

