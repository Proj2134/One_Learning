# One Learning - Internal Training Platform

This is a Next.js application for an internal training platform called "One Learning". It is built with Next.js, React, Tailwind CSS, ShadCN UI components, and Firebase.

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Before you begin, ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v20.x or later recommended)
- [npm](https://www.npmjs.com/) (which comes with Node.js) or another package manager like `yarn` or `pnpm`.

### Installation

1.  **Clone the repository** (or download the source code).

2.  **Navigate to the project directory**:
    ```bash
    cd <your-project-folder>
    ```

3.  **Install dependencies**:
    Using npm:
    ```bash
    npm install
    ```
    Or using yarn:
    ```bash
    yarn install
    ```

### Firebase Configuration

The application uses Firebase for authentication and database services. You need to connect it to your own Firebase project.

1.  **Create a Firebase Project**:
    - Go to the [Firebase Console](https://console.firebase.google.com/).
    - Click on "Add project" and follow the on-screen instructions to create a new project.

2.  **Register a Web App**:
    - Inside your new Firebase project, click the Web icon (`</>`) to add a new web app.
    - Give your app a nickname and click "Register app".
    - Firebase will provide you with a `firebaseConfig` object. Copy this object.

3.  **Update the Firebase Configuration File**:
    - Open the file `src/lib/firebase.ts` in your code editor.
    - You will see a `firebaseConfig` constant. Replace its contents with the configuration object you copied from the Firebase console.

4.  **Enable Firebase Services**:
    - In the Firebase Console, navigate to the **Authentication** section.
      - Click "Get started".
      - On the "Sign-in method" tab, enable the **Email/Password** provider.
    - In the Firebase Console, navigate to the **Firestore Database** section.
      - Click "Create database".
      - Start in **test mode** for now. This will allow open access for development. You can secure it later with Security Rules.
      - Choose a location for your database.

### Running the Application

This project consists of two main parts: the Next.js frontend and a Genkit AI backend for generative AI features. You will need to run both concurrently in separate terminal windows.

**1. Run the Next.js Development Server:**

In your first terminal, run the following command to start the web application:

```bash
npm run dev
```

This will start the Next.js app, which is typically accessible at `http://localhost:9002`.

**2. Run the Genkit Development Server:**

For AI-powered features to work, you need to run the Genkit server. In a second terminal, run:

```bash
npm run genkit:dev
```

This starts the Genkit development UI, which is usually available at `http://localhost:4000`.

With both servers running, you can now open `http://localhost:9002` in your browser to view and interact with the application.

## System Design

The application is a modern full-stack web application built on the Next.js framework, leveraging a serverless architecture with Firebase for backend services.

### Tech Stack

- **Frontend**: Next.js with React (App Router), TypeScript, Tailwind CSS, ShadCN UI
- **Backend**: Next.js API Routes (Serverless Functions)
- **Database**: Google Firestore (NoSQL)
- **Authentication**: Firebase Authentication
- **File Storage**: Firebase Storage
- **AI/ML**: Genkit (for future generative AI features)

### Architecture

1.  **Component-Based UI**: The frontend is built with reusable React components, styled with Tailwind CSS and utilizing pre-built components from ShadCN for a consistent and modern UI.
2.  **Server-Side Rendering (SSR) & Static Site Generation (SSG)**: Next.js is used to optimize performance. Pages that can be static are pre-rendered at build time, while dynamic pages are rendered on the server or client as needed.
3.  **Serverless Backend**: The backend logic is encapsulated in serverless functions (Next.js API routes). The `src/lib/services.ts` file contains functions that interact with Firebase services, which are called from these routes and client components.
4.  **Firebase Integration**:
    - **Firestore**: The primary database for storing all application data, including users, training modules, quizzes, and articles. The data is structured into collections (`trainingModules`, `quizzes`, `employees`, etc.).
    - **Firebase Authentication**: Handles user sign-up and sign-in. It securely manages user sessions.
    - **Firebase Storage**: Used for storing user-uploaded files like module thumbnails and article documents.

## Feature Overview

The platform provides a comprehensive set of features for both learners and administrators.

### Core Learner Features

- **Authentication**: Users can create an account and log in using their email and password. The system distinguishes between standard users and administrators.
- **Dashboard**: The main landing page after login, providing a quick summary of available content with statistics on total modules, quizzes, and employees.
- **Training Modules**:
    - **Browse**: Learners can browse a list of all available training modules.
    - **Search & Filter**: Modules can be searched by title or description and filtered by category.
    - **Module Content**: Learners can view the content of each module, which is broken down into sections. They can navigate through sections and access related resources like videos, documents, or websites.
- **Quizzes**:
    - **Browse**: Users can see all available quizzes and filter them by the module they are related to.
    - **Take Quiz**: An interactive quiz interface allows users to answer multiple-choice questions.
    - **Results**: After submitting, users see their score and a review of their answers.
- **Knowledge Base**: A searchable repository of articles, SOPs, and other documents. Users can search by keyword and filter by category.

### Administrator Features

The admin panel is a centralized hub for managing all content on the platform.

- **Module Management**:
    - **CRUD Operations**: Admins can create, read, update, and delete training modules.
    - **Content Editor**: A dedicated interface allows admins to add, edit, and reorder sections within a module, including uploading resources (documents, videos) or linking to external sites.
- **Quiz Management**:
    - **CRUD Operations**: Admins can create, read, update, and delete quizzes.
    - **Question Editor**: A dynamic form for adding, editing, and removing questions and their multiple-choice options.
- **Knowledge Base Management**:
    - **CRUD Operations**: Admins can create, read, update, and delete knowledge base articles.
    - **File Uploads**: Admins can attach documents to articles.
- **Employee Management**:
    - **View Employees**: Admins can view a list of all registered employees, with search and filter capabilities.
    - **Add Employees**: A dialog to manually add new employee profiles to the system.
    - **Data Export**: Admins can export a CSV file of the current employee list.

## Future Improvements

- **User Progress Tracking**: Implement robust tracking of user progress through training modules and quizzes. The dashboard and user profiles should reflect this data.
- **Certifications**: Award certificates upon successful completion of a training module or a series of modules.
- **AI-Powered Content Generation**: Integrate Genkit to assist admins in creating quiz questions and module content.
- **Advanced Reporting**: Provide admins with detailed analytics on user engagement, quiz performance, and module popularity.
- **Role-Based Access Control (RBAC)**: Introduce more granular roles beyond just "admin" and "learner" (e.g., "Content Creator", "Manager").
- **Gamification**: Add badges, leaderboards, and points to increase user engagement.
