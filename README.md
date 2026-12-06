
# TuneVault - Music Library Application

## Project Overview

TuneVault is a web-based music library application that allows users to explore, search, filter, and sort a collection of music albums. The application provides an organized interface and dynamically updates statistics based on the user's search results.

This project demonstrates the Software Development Life Cycle (SDLC), Agile development, automated testing, software design patterns, version control, and continuous integration and deployment.

## Live Application

https://tunevault-nevin.onrender.com

## Features

- Search albums by artist, album title, or genre.
- Filter albums by music genre.
- Sort albums by artist, album title, or release year.
- Display total albums, unique artists, and unique genres.
- Responsive desktop and mobile layouts.
- Dynamic album card generation.
- Loading indicators and user-friendly error messages.
- Retry functionality for failed requests.
- Basic application error logging.
- Automated testing and CI/CD integration.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- JSON
- Node.js
- npm
- Jest
- Git and GitHub
- GitHub Actions
- Render
- Jira

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- A modern web browser

### Installation

1. Clone the repository:

       git clone https://github.com/NevinBolin03/TuneVault-Nevin.git

2. Navigate to the project directory:

       cd TuneVault-Nevin

3. Install dependencies:

       npm install

4. Start the local development server:

       npx serve .

5. Open the localhost address displayed in the terminal.

## Project Structure

    TuneVault-Nevin/
    |
    |-- .github/
    |   |-- workflows/
    |
    |-- __tests__/
    |   |-- app.test.js
    |   |-- sorting.test.js
    |   |-- statistics.test.js
    |   |-- error-handling.test.js
    |
    |-- app.js
    |-- index.html
    |-- styles.css
    |-- data.json
    |-- package.json
    |-- package-lock.json
    |-- README.md

## System Architecture

TuneVault uses a client-side architecture that separates the user interface, application logic, styling, and data storage.

    User
      |
      v
    User Interface (index.html)
      |
      v
    Application Logic (app.js)
      |
      +-- Search and Filtering
      +-- Sorting Strategies
      +-- Statistics Calculation
      +-- Album Card Factory
      +-- Error Handling
      |
      v
    JSON Data Source (data.json)
      |
      v
    Updated User Interface

### Architecture Components

| Component | Responsibility |
|-----------|----------------|
| index.html | Provides the application structure and user interface. |
| styles.css | Controls visual appearance and responsive layouts. |
| app.js | Handles application logic and user interactions. |
| data.json | Stores the music collection. |
| Jest | Provides automated software testing. |
| GitHub Actions | Supports continuous integration. |
| Render | Hosts the deployed application. |

## Architecture and Design Decisions

### Client-Side Architecture

A client-side architecture was selected because TuneVault does not currently require user accounts, database transactions, or server-side processing. This approach reduces complexity and makes the application easier to deploy and maintain.

### Separation of Concerns

HTML, CSS, JavaScript, and JSON are stored in separate files. This makes the application easier to understand, test, and modify without unnecessarily affecting other components.

### JSON Data Storage

JSON was selected because it provides a simple and readable way to store album information. A future version could replace the JSON file with a database and backend API.

### Independent Application Functions

Search, sorting, statistics, and validation are implemented using independent functions. This improves maintainability and allows individual features to be tested without relying on the entire application.

## Software Design Patterns

### 1. Strategy Pattern

Location: app.js

The Strategy Pattern is implemented through the sortingStrategies object and sortAlbumList function.

Separate sorting strategies are provided for:

- Artist name
- Album title
- Release year

This pattern allows the application to select a sorting algorithm based on user input. Additional sorting options can be introduced without significantly changing existing application logic.

Benefits:

- Reduces unnecessary conditional statements.
- Improves maintainability.
- Supports future sorting options.
- Makes sorting algorithms easier to test.

### 2. Simple Factory Pattern

Location: app.js

The Simple Factory Pattern is implemented through the AlbumCardFactory class.

The factory centralizes the creation of album cards, including album titles, artists, genres, release years, and cover emojis.

The factory also provides default values for missing information and escapes HTML characters before rendering.

Benefits:

- Reduces duplicate card creation code.
- Provides consistent album card formatting.
- Simplifies future interface changes.
- Improves maintainability and testability.

## Automated Testing

TuneVault uses Jest to test individual functions and application behavior.

Run all tests:

    npm test

### Test Coverage

| Test File | Number of Tests |
|-----------|-----------------|
| app.test.js | 21 |
| sorting.test.js | 13 |
| statistics.test.js | 22 |
| error-handling.test.js | 23 |
| Total | 79 |

The automated tests cover:

- Album data loading.
- Search and filtering.
- Sorting algorithms.
- Statistics calculations.
- Album card creation.
- Empty collections.
- Invalid data.
- Network failures.
- HTTP errors.
- Loading states.
- Application recovery.
- Error logging.

The latest local testing reported all 79 tests passing.

## Continuous Integration and Deployment

TuneVault uses GitHub Actions and Render to support its CI/CD workflow.

The intended development workflow is:

    Create Feature Branch
            |
            v
    Implement and Test Changes
            |
            v
    Commit and Push Changes
            |
            v
    Create Pull Request
            |
            v
    GitHub Actions Automated Tests
            |
            v
    Review and Merge into Main
            |
            v
    Render Production Deployment

Automated testing helps identify problems before changes are introduced into production.

Feature branches and pull requests are used to organize development and document individual improvements.

## Production Error Handling

TuneVault includes error-handling functionality for:

- Failed network requests.
- HTTP response errors.
- Invalid JSON data.
- Unexpected JavaScript errors.
- Unhandled promise rejections.

When album data cannot be loaded, the application displays a user-friendly error message and allows the user to retry the request.

## Application Monitoring

TuneVault provides basic browser-console error logging.

Error logs include:

- Application context.
- Error messages.
- Timestamps.

These logs can be accessed through the browser's developer tools.

The current monitoring implementation does not include centralized error reporting or automated uptime alerts.

## Agile Project Management

Jira was used to organize user stories, sprint planning, development tasks, and project progress.

### Sprint 1 - Minimum Viable Product

- Establish the initial application.
- Display music album information.
- Implement basic user interactions.
- Configure testing and deployment.

### Sprint 2 - Feature Development

- Improve music search functionality.
- Improve album sorting functionality.
- Improve music library statistics.
- Improve user interface and usability.
- Implement two software design patterns.
- Improve code organization and maintainability.
- Expand automated testing and error handling.

Jira Project:

https://ic-team-gyb1t324.atlassian.net/jira/software/projects/TML/boards/37/backlog

## Troubleshooting

### Albums are not loading

- Confirm that data.json exists.
- Verify that the application is running through a local server.
- Check the browser console for errors.
- Use the Try Again button.

### Tests are failing

Run:

    npm install
    npm test

Review the test output to identify the failing function.

### Changes are not appearing

- Save all modified files.
- Refresh the browser.
- Clear the browser cache if necessary.
- Confirm that the latest changes have been merged into main.
- Check the Render deployment status.

### GitHub Actions checks are failing

- Open the Actions tab in GitHub.
- Select the failed workflow.
- Review the error logs.
- Correct the issue and push the updated code.

## Current Limitations

- Album information is stored in a static JSON file.
- User accounts are not currently supported.
- Albums cannot be permanently added or removed through the interface.
- Monitoring is limited to browser-console logging.

## Future Improvements

- Implement user authentication.
- Add a backend API and database.
- Allow users to add, edit, and delete albums.
- Create personalized music collections.
- Integrate external music APIs.
- Implement centralized error monitoring.

## Developer

Nevin Bolin

Computer Science Student

Illinois College
