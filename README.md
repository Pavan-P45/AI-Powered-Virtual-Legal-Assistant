# AI-Powered Virtual Legal Assistant for Case Analysis and Verdict Prediction

An AI-powered virtual legal assistant designed to help users analyze legal cases and documents. The application provides an interactive interface for asking legal questions, uploading case documents, generating case summaries, and predicting possible verdict outcomes based on the provided case information.

The application also includes user authentication and profile management, providing a structured environment for legal case analysis.

## Features

- User authentication and sign-in
- User profile management
- Dashboard for accessing the legal assistant
- AI-powered legal question answering
- Upload legal documents/PDFs for analysis
- Case document summarization
- Extraction of important information from legal cases
- Relevant legal information and references
- Verdict prediction based on the analyzed case
- New topic functionality for starting a fresh conversation
- Interactive chat-based interface
- Secure user account management

## Screenshots

### Home Page

![Home Page](screenshots/home.png)

### Login Page

![Login Page](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Profile Details

![Profile Details](screenshots/profile-details.png)

### Legal Assistant Interface

![User Interface](screenshots/user-interface.png)

### Case Analysis and Response

![Response](screenshots/response.png)

## How It Works

1. **Sign In**
   - Users sign in to the application using the authentication system.

2. **Access Dashboard**
   - After authentication, users are redirected to the dashboard.

3. **Ask Legal Questions**
   - Users can interact with the virtual legal assistant through the chat interface.

4. **Upload Case Documents**
   - Users can upload legal documents/PDFs for analysis.

5. **Case Summarization**
   - The application analyzes the uploaded document and generates a concise summary of the case.

6. **Legal Analysis**
   - Important facts and relevant legal information are presented to the user.

7. **Verdict Prediction**
   - Users can request a predicted outcome based on the analyzed case information.

8. **Continue the Conversation**
   - Users can ask additional questions or start a new topic for another case.

## Technologies Used

- Next.js
- React
- TypeScript
- Tailwind CSS
- Clerk Authentication
- AI-powered legal analysis
- PDF document processing

## Project Structure

```text
AI-Powered-Virtual-Legal-Assistant-for-Case-Analysis-and-Verdict-prediction/
│
├── app/
│   ├── dashboard/
│   ├── chat/
│   ├── profile/
│   └── ...
│
├── components/
│
├── data/
│
├── lib/
│
├── public/
│
├── screenshots/
│   ├── home.png
│   ├── login.png
│   ├── dashboard.png
│   ├── profile-details.png
│   ├── user-interface.png
│   └── response.png
│
├── types/
│
├── db.js
├── middleware.ts
├── package.json
└── README.md