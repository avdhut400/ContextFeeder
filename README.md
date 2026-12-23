# 🧠 ContextFeeder

### An LLM Context Management System

**ContextFeeder** is an LLM context-feeding application designed to solve context loss in Large Language Models (LLMs). It organizes, stores, and retrieves relevant information from previous conversations to provide meaningful context to AI models.

---
## 🚀 Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS)
- npm
- MongoDB (Local MongoDB or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/avdhut400/ContextFeeder.git
```

```bash
cd ContextFeeder
```

### 2. Install Dependencies

Install root dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
npm install --prefix server
```

Install frontend dependencies:

```bash
npm install --prefix client
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Copy the example configuration:

```bash
```

For Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

Update `server/.env` with your configuration:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash

JWT_SECRET=your_long_random_secret

CLIENT_URL=http://localhost:5173

NODE_ENV=development
```

**Important:** Replace the placeholder values with your own configuration. Never upload your `.env` file or expose API keys and database credentials on GitHub.

### 4. Run the Application

From the project root directory, execute:

```bash
npm run dev
```

This command starts both the frontend and backend development servers concurrently.

### 5. Access the Application

Open your browser:

**Frontend:**
```text
http://localhost:5173
```

**Backend:**
```text
http://localhost:5000
```

### 6. Stop the Application

Press:

```text
Ctrl + C
```

in the terminal to stop the development servers.

---

## Database Design (ER Diagram)

The application uses MongoDB with Mongoose ODM to manage its database structure. It consists of four primary collections:

- **User:** Stores user information, including name, email, and encrypted password.
- **Conversation:** Stores imported conversations, their source, original content, and processing status.
- **Memory:** Stores extracted information such as facts, summaries, technical details, preferences, decisions, and tasks.
- **ContextGraph:** Stores knowledge graph information, including nodes, edges, and relationships between memories.

### Entity Relationships

- One User can have multiple Conversations.
- One User can have multiple Memories.
- One User can have multiple ContextGraphs.
- One Conversation can be associated with multiple Memories.
- One Conversation can be associated with multiple ContextGraphs.
- ContextGraph nodes can reference Memory documents.

### ER Diagram

[View Interactive Database ER Diagram](https://mermaid.live/edit#pako:eNrFk2Fv2jAQhv-K5c-ASICQ5BujbENToQI6bVMkdMTX4C2x0dkZY5T_PoWNtilG2iSk5VPOz93F75u7PU-1QB7zhBKFdCMhIyiqgDHG7uejGdufouqZrr5iaseCLaVgdx9eorklqTKmoEDHMRYgc3bvqtiAMVtN4iW6AYssJQSLYmDPSLkRdXKoXk7BcDr5OJrNB4vxdPLX139CpUEaC_bWdVUrbe5SZ3RJqQtokplUkA-1sqhqQiZlsUJiBRoDGQ51WcenzhZsaa5mze3odjr7fCVTnmiq1XckA1ZqddG63Qb_wdH03LABEeyYhcw4bJTFRpMFVf8Lb7TOERSTZo45phbFpYFZjD4t3s0Gd-__hzevd-a3UqUFmvNjFBlebyCOK_742GzqfX1vYqa3yrjS_szQ5YSanc9pzvV83TNDhQT2WWEtWzs_AMboVFYil1tp1455d9cRPiChSlEsV7uqgjd4RlLw2FKJDV4gFVCFfF91S7hdY4EJj1nCBdC3hCfqwBt8A-qL1sWpjHSZrXn8ALnBI-Txnv_gsed5rSiM_E7P6_SjKPS9Bt_xuOm3260w8nth2O36Yb8X-ocG_3ls6Lf8oN0Ngm7Y8aOgHfQ7h18JPbo9)

**Database:** MongoDB  
**ODM:** Mongoose  
**Relationship Management:** ObjectId References and Embedded Documents

---

## 🧪 Testing

- Use Postman to test backend API endpoints.
- Verify API responses and HTTP status codes.
- Check MongoDB database operations.
- Test the major application workflows through the frontend.
## 🚨 Problem Statement

Large Language Models often struggle to maintain continuity across multiple conversations. Due to limited context windows and the lack of persistent conversational memory, users frequently need to repeat information and provide the same context again.

This creates several challenges:

- Repetitive prompting and information sharing.
- Loss of important conversational context.
- Lack of continuity across interactions.
- Difficulty retrieving relevant information from previous conversations.
- Inefficient utilization of LLM context windows.

## 💡 Our Solution

ContextFeeder introduces a structured context management layer that stores and organizes conversational memories and makes relevant information available for future LLM interactions.

Instead of repeatedly providing the same information, users can retrieve previously stored context and use it to support more consistent and context-aware AI interactions.

---

## ✨ Key Features

- **Context Management:** Store and organize important conversational information.
- **Memory Management:** Maintain structured memory records from conversations.
- **Conversation Isolation:** Organize memories separately for individual conversations.
- **Context Graph Visualization:** Visualize memory nodes and their relationships.
- **Context Retrieval:** Retrieve relevant stored information for LLM context.
- **LLM Integration:** Designed to provide relevant context to language models.

---
---
### AI Development Experience – Code0

# Code0 AI Development Documentation

## Project: ContextFeeder

### Activity 1: Project Architecture Understanding

**Task:** Understand the existing MERN application architecture.

**How Code0 Was Used:** Used Code0 to analyze the project structure and understand the responsibilities of frontend components, backend routes, controllers and database models.

**Independent Verification:** Manually inspected the project folders, imports, exports and API flow.

**Outcome:** Improved understanding of the existing application architecture.

### Activity 2: Frontend Development

**Task:** Review React components and frontend functionality.

**How Code0 Was Used:** Used Code0 to review React components and identify possible improvements in component structure and API integration.

**Independent Verification:** Ran the frontend and checked component rendering and API responses.

**Outcome:** Improved frontend code organization and functionality.

### Activity 3: Backend API Development

**Task:** Review Express.js API implementation.

**How Code0 Was Used:** Used Code0 to review API controllers, request handling and error-handling logic.

**Independent Verification:** Tested API endpoints and checked HTTP status codes and response data.

**Outcome:** Improved API reliability and maintainability.

### Activity 4: MongoDB Integration

**Task:** Review database models and operations.

**How Code0 Was Used:** Used Code0 to examine Mongoose schemas and database operations.

**Independent Verification:** Checked database records and tested create, read and update operations.

**Outcome:** Improved understanding and validation of database operations.

### Activity 5: Debugging and Testing

**Task:** Identify and resolve application bugs.

**How Code0 Was Used:** Used Code0 to investigate errors and suggest possible debugging approaches.

**Independent Verification:** Reproduced the issue, tested the suggested fix and checked the application again.

<img width="1280" height="960" alt="WhatsApp Image 2026-12-21 at 10 05 00 AM" src="https://github.com/user-attachments/assets/f4a0ab99-d788-4c89-adde-e9f99891b94f" />
<img width="1280" height="960" alt="WhatsApp Image 2026-12-21 at 10 04 51 AM" src="https://github.com/user-attachments/assets/31206da3-a463-419c-9297-07153d972e29" />
<img width="1280" height="960" alt="WhatsApp Image 2026-12-21 at 10 04 46 AM" src="https://github.com/user-attachments/assets/c688ee79-1a65-4ebd-845e-0bbc6ba94b9f" />
<img width="1280" height="960" alt="WhatsApp Image 2026-12-21 at 10 04 38 AM" src="https://github.com/user-attachments/assets/edd6a71a-99fb-461b-a44a-7154aad3e246" />

**Outcome:** Resolved verified issues and improved application stability.
---

---
### Scrrenshot
<img width="1920" height="912" alt="SnapPage_2026-12-21_09-12-49" src="https://github.com/user-attachments/assets/ebd9021c-1eba-4602-90a6-f3e5304d85eb" />
<img width="1920" height="912" alt="SnapPage_2026-12-21_09-13-19" src="https://github.com/user-attachments/assets/fe86bfc1-0e76-4b16-897d-09ad019f20ea" />
<img width="1920" height="912" alt="SnapPage_2026-12-21_09-13-43" src="https://github.com/user-attachments/assets/eefa6120-2115-4011-86f2-c1ab23b7fbeb" />
<img width="1920" height="912" alt="SnapPage_2026-12-21_09-13-59" src="https://github.com/user-attachments/assets/8f7a8039-0504-43ed-86ca-9118fbda787d" />
<img width="1920" height="912" alt="SnapPage_2026-12-21_09-14-17" src="https://github.com/user-attachments/assets/a5d9fe67-f180-45e0-b1e2-706fcb6d0289" />
<img width="1920" height="912" alt="SnapPage_2026-12-21_09-14-43" src="https://github.com/user-attachments/assets/d8a1a632-9160-40b9-9870-c558828d8589" />
<img width="1920" height="912" alt="SnapPage_2026-12-21_09-14-54" src="https://github.com/user-attachments/assets/fa87f36a-5cd6-45de-91e2-e72520f51c79" />
<img width="1920" height="912" alt="SnapPage_2026-12-21_09-15-14" src="https://github.com/user-attachments/assets/614d9813-a176-45c2-8d4c-e512faa6c0b9" />

---

## 🏗️ System Architecture

ContextFeeder follows a client-server architecture with separate frontend, backend, database, and LLM integration layers.

```text
                  USER
                    |
                    v
             React.js Frontend
                    |
                    v
              REST APIs
                    |
                    v
           Node.js + Express.js
                    |
           +--------+--------+
           |                 |
           v                 v
        MongoDB          Gemini API
           |                 |
           v                 v
    Conversation &       AI Language
    Memory Storage       Processing
           |
           v
     Context Management
           |
           v
     Context Retrieval
           |
           v
     Relevant LLM Context
           |
           v
      Context-Aware
        Interaction
```

### Architecture Components

1. **Frontend Layer:** React.js provides the interface for managing conversations, memories, and context graphs.
2. **Backend Layer:** Node.js and Express.js handle API requests, application logic, and memory operations.
3. **Database Layer:** MongoDB stores conversation data, memory records, and context graph information.
4. **LLM Integration Layer:** Google Gemini API provides language model capabilities.
5. **Context Management Layer:** Organizes and retrieves stored memories to prepare relevant context for LLM interactions.

---

## 💻 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| LLM Integration | Google Gemini API |
| API Communication | REST API, Axios |
| Graph Visualization | React Flow |
| Version Control | Git, GitHub |
| Development Tools | VS Code |

---

## 🔄 Working Flow

1. Users interact with the ContextFeeder application.
2. Conversation-related information is organized into memory records.
3. Memory records are stored in MongoDB.
4. Memories are organized by their respective conversations.
5. Relevant stored information can be retrieved for future interactions.
6. Retrieved context can be supplied to an LLM to support context-aware responses.

---

## 🔮 Future Scope

- AI-powered semantic memory retrieval.
- Intelligent memory relationship detection.
- Automatic conversation summarization.
- Vector database integration.
- Context ranking and relevance scoring.
- Token optimization for LLM context windows.
- Support for multiple LLM providers.
- Automated memory extraction and categorization.

---

## 🎯 Project Objective

To build an intelligent context management system that helps LLM-based applications preserve conversational continuity, reduce repetitive prompting, and provide relevant information to language models when needed.

---

## Testing & Verification

API testing was performed independently using Postman.

- Tested GET and POST API endpoints.
- Verified HTTP status codes and response data.
- Checked database operations.
- Verified API error responses.

<img width="1280" height="960" alt="WhatsApp Image 2026-12-21 at 10 13 11 AM" src="https://github.com/user-attachments/assets/a42007e0-c907-4987-abe8-c7261d26ce44" />
<img width="1280" height="960" alt="WhatsApp Image 2026-12-21 at 10 13 16 AM" src="https://github.com/user-attachments/assets/db851ebc-640d-4903-aee5-dcf5b54925c7" />


## 👨‍💻 Author

**Avdhut Magar**

GitHub: [@avdhut400](https://github.com/avdhut400)

**Repository:** [ContextFeeder](https://github.com/avdhut400/ContextFeeder)

---

### ContextFeeder

*Feed the right context. Get more meaningful AI responses.*
