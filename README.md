# Narraplus Comics - Mobile Application

Narraplus Comics is a mobile application designed to provide users with a seamless experience exploring comics and animations in one spot. It combines a visually appealing interface with robust features like user authentication, animated onboarding, content browsing, and community engagement through comments and likes. Built using **React Native** and **Firebase**, this app ensures smooth performance and secure data handling.

## Key Features

- **Onboarding Screens**: Engaging animations and visuals to welcome users.
- **User Authentication**: Secure login, signup, and session management.
- **Firebase Integration**: Firestore for real-time data updates, storage for media uploads, and authentication for user sessions.
- **Community Interaction**: Commenting, liking, and replying to posts.
- **Content Browsing**: Explore comics and animations with progress tracking.

---

## Setup Instructions

1. **Clone the Repository**:

   ```bash
   git clone hhttps://github.com/smcomics/smcomics.git
   cd smcomics
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start the project**:
   ```bash
   npm start
   ```

## Branching Strategy

This project follows a structured branching strategy to ensure stable releases and smooth collaboration.

### Main Branches

- **`main`**: The production-ready branch. Only stable and thoroughly tested code should be merged here.
- **`preview`**: The branch used for sending out updates and previews before merging to `main`.

### Guidelines for `preview`

1. **Purpose**:
   The `preview` branch is intended for updates that have been confirmed and tested. It serves as the final review stage before merging to `main`.

2. **Rules**:
   - Code should only be pushed or merged into `preview` after it has been reviewed and tested in a separate branch.
   - Use pull requests to merge code into `preview`, ensuring that all team members can review changes.
   - Once changes in `preview` are confirmed, they can be merged into `main`.

## Contribution Guidelines

We welcome contributions to the project! Follow the steps below to ensure a smooth development process.

### Steps to Contribute

1. **Create a Feature Branch**:
   Always create a new branch for your work. This keeps the `main` and `preview` branches clean and stable.

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Your Changes:**

   Work on your feature or fix while ensuring you do not break existing functionality.
   Write clear and concise commit messages to document your changes.

3. **Test Your Changes Locally:**

   Test your changes thoroughly to ensure they work as expected.
   Confirm that your changes do not introduce any bugs or performance issues.

4. **Submit a Pull Request:**

   Push your branch to the repository
   Submit a pull request

   ```bash
   git push origin feature/your-feature-name
   ```
