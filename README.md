# Task Management Board

A Kanban-style task management application developed as part of the NextPlay assignment.

## Overview

This project is a task management application that allows users to organize, track, and manage tasks through a visual Kanban board. The application includes authentication, task management features, filtering, sorting, analytics, and a responsive user interface.

## Features Implemented

### Authentication

- User sign up and login
- User-specific task storage using Supabase authentication

### Task Management

- Create tasks
- Edit tasks
- Delete tasks
- View task details
- Pin important tasks

### Kanban Board

- Drag and drop task movement
- Task workflow columns:
  - To Do
  - In Progress
  - In Review
  - Done

### Task Organization

- Task priorities:
  - High
  - Medium
  - Low
- Task categories
- Due dates

### Search and Filtering

- Search tasks by title
- Filter by:
  - Status
  - Priority
  - Category
  - Completion
  - Due date

### Dashboard

- Total task count
- Completed tasks
- Tasks in progress
- Review tasks
- Completion percentage
- Category statistics
- Upcoming tasks
- Pinned tasks

### User Interface

- Dark mode
- Responsive design
- Loading state
- Error and success notifications
- Task detail modal

## Technologies Used

- React
- Vite
- JavaScript
- Supabase
- CSS
- @hello-pangea/dnd

## Installation and Setup

Clone the repository:

```bash
git clone <repository-url>
```

Navigate to the project folder:

```bash
cd <project-folder>
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## Environment Setup

Create a `.env` file and add your Supabase credentials:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
```

## Project Structure

```
src/
├── App.jsx
├── App.css
├── supabaseClient.js
└── main.jsx
```

## Screenshots

Screenshots can be added here to demonstrate the application's interface.

## Notes

This project was developed as part of the NextPlay assignment and demonstrates implementation of a full-stack task management application using React and Supabase.
