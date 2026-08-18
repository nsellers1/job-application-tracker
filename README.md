# Job Application Tracker

A full-stack web application for managing and tracking job applications, interviews, deadlines, offers, and application outcomes.

## Screenshots

![Job Application Tracker](screenshots/dashboard.png)



## Features

* Create, edit, and delete job applications
* Track application status:

  * Applied
  * Interview
  * Offer
  * Rejected
* Search applications by company or position
* Filter applications by status
* Dashboard with application statistics
* Track application deadlines
* Automatic deadline indicators for:

  * Due today
  * Due tomorrow
  * Due soon
  * Overdue
* Persistent data storage using SQLite
* Responsive interface for desktop and mobile screens

## Tech Stack

**Frontend**

* HTML5
* CSS3
* JavaScript

**Backend**

* Node.js
* Express.js
* REST API

**Database**

* SQLite

## Project Structure

```text
job-application-tracker/
├── database/
│   └── database.js
├── public/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── .gitignore
├── package-lock.json
├── package.json
└── server.js
```

## Getting Started

### Prerequisites

* Node.js
* npm

### Installation

Clone the repository:

```bash
git clone https://github.com/nsellers1/job-application-tracker.git
```

Navigate to the project directory:

```bash
cd job-application-tracker
```

Install dependencies:

```bash
npm install
```

Start the application:

```bash
node server.js
```

Open the application in your browser:

```text
http://localhost:3000
```

The SQLite database is created automatically when the application starts.

## API Endpoints

| Method | Endpoint                | Description                   |
| ------ | ----------------------- | ----------------------------- |
| GET    | `/api/applications`     | Retrieve applications         |
| POST   | `/api/applications`     | Create an application         |
| PUT    | `/api/applications/:id` | Update an application         |
| DELETE | `/api/applications/:id` | Delete an application         |
| GET    | `/api/stats`            | Retrieve dashboard statistics |

## What I Learned

This project gave me hands-on experience building a complete full-stack application and connecting a browser-based frontend to a backend REST API and relational database.

Key areas I practiced include:

* Designing REST API endpoints
* CRUD operations
* SQLite database integration
* Parameterized SQL queries
* Asynchronous JavaScript and API requests
* DOM manipulation
* Search and filtering
* Responsive UI design
* Client/server data validation
* Error handling

## Future Improvements

Potential future improvements include:

* User authentication and individual accounts
* Application notes and interview history
* Email or browser deadline reminders
* Data visualization and application success-rate analytics
* Automated testing
* Deployment to a cloud platform

## License

This project is available for educational and portfolio purposes.
