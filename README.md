# Real-Time Astrological Chat Application

## Table of Contents

- [Description](#description)
- [Technologies Used](#technologies-used)
- [Features](#features)
- [Project Architecture](#project-architecture)
- [Workflow](#workflow)
- [Installation](#installation)
- [Usage](#usage)
- [Future Enhancements](#future-enhancements)
- [Contribution](#contribution)
- [License](#license)
- [Contact](#contact)

---

## Description

The Real-Time Astrological Chat Application is a web-based platform that enables users to communicate with astrologers in real time. The system includes an automatic handover mechanism that transfers chats to another available astrologer when the current astrologer becomes unavailable. Additionally, AI-generated chat summaries help new astrologers quickly understand previous conversations and provide seamless support.

---

## Technologies Used

### Backend

- **ASP.NET Core 6.0 Web API** – Backend framework for building REST APIs
- **SignalR 6.0** – Enables real-time communication
- **Entity Framework Core 6.0** – ORM for database operations
- **SQL Server** – Database for storing users and chat information
- **JWT Authentication** – Secure user authentication and authorization

### Frontend

- **React.js 18** – Builds dynamic user interfaces
- **Axios** – Handles API requests
- **HTML/CSS/JavaScript** – Frontend styling and functionality

### AI Service

- **OpenAI API** – Generates summaries of previous chat conversations


## Features

- Real-time communication between users and astrologers
- Automatic chat handover if an astrologer goes offline
- AI-generated chat summaries
- Authentication and authorization support
- User-friendly interface
- Live online/offline status updates
- Scalable layered architecture
- Seamless user experience

---

## Project Architecture

The application follows a layered architecture:

```text
AstroChat
│
├── API Layer
│     ├── Controllers
│     └── Hubs
│
├── Application Layer
│     ├── DTOs
│     ├── Interfaces
│     └── Services
│
├── Infrastructure Layer
│     ├── Data
│     └── Repositories
│
├── Domain Layer
│     ├── Entities
│     └── Enums
│
└── Frontend (React)


```

---

## Workflow

1. User logs into the application.
2. User initiates a chat request.
3. The system checks for available astrologers.
4. The chat request is assigned to an available astrologer.
5. Messages are exchanged in real time using SignalR.
6. User and astrologer communicate seamlessly.
7. If the astrologer disconnects:

   - System automatically assigns another astrologer.
   - Previous chat messages are processed.
   - AI generates a summary of previous conversations.

8. The newly assigned astrologer receives the summary.
9. Chat continues without interruption.

---

## Installation

### Clone Repository

```bash
git clone https://github.com/Ayushikumbhare25/AstroChat.git
cd AstroChat
```

### Backend Setup

Restore packages:

```bash
dotnet restore
```

Run backend:

```bash
dotnet run
```

### Frontend Setup

Install dependencies:

```bash
npm install
```

Run frontend:

```bash
npm run dev
```

### Database Setup

Update connection string in:

```json
appsettings.json
```

Apply database migrations:

```bash
dotnet ef database update
```

---

## Usage

1. Register/Login into the application.
2. Start a chat session.
3. System automatically assigns an available astrologer.
4. Exchange messages in real time.
5. If the astrologer goes offline:

   - Chat is transferred automatically.
   - AI generates a summary.

6. The new astrologer receives the summary and continues the conversation.

---


## Future Enhancements

- Voice calling support
- Video consultation support
- Payment gateway integration
- Push notification system
- Chat history analytics
- Multi-language support
- Appointment booking functionality

---

## Contribution

Contributions are welcome.

Steps:

1. Fork the repository

2. Create a feature branch

```bash
git checkout -b feature-name
```

3. Commit changes

```bash
git commit -m "Added new feature"
```

4. Push changes

```bash
git push origin feature-name
```

5. Create a Pull Request

---

## License

This project is licensed under the MIT License.

---

## Contact

**Name:** Ayushi Kumbhare
**Email:** ayushikumbhare2504@gmail.com 
