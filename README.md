# HewKaoo (หิวข้าว) - AI-Powered LINE Chatbot

HewKaoo is a smart LINE Chatbot designed to help users decide what to eat and recommend restaurants. Built with Node.js, it leverages the **Google Gemini API** to analyze user intent dynamically and serves rich, interactive UI via **LINE Flex Messages**.

## Key Features

* **AI Intent Classification:** Utilizes `gemini-2.5-flash` to understand natural language, extracting intents (`FOOD`, `RESTAURANT`, or `UNKNOWN`) and specific keywords from user messages.
* **Dynamic Search:** Intelligently maps extracted keywords (e.g., "หมูปิ้ง", "ผัดไทย") to the mock database and returns highly relevant recommendations.
* **Hybrid Architecture:** Combines zero-cost rule-based keyword matching with AI analysis to optimize API token usage and response time.
* **Robust Error Handling:** * Gracefully handles non-text inputs (Stickers, Images, Locations, Contacts).
    * Implements character limit checks to prevent token abuse.
    * Handles API rate limits (HTTP 429) and server overloads (HTTP 503) with seamless fallback responses.
* **Rich Interactive UI:** Delivers beautiful LINE Flex Messages with dynamic food nutrition data, restaurant ratings, and interactive routing buttons.

## Tech Stack

* **Backend:** Node.js, Express.js
* **Messaging API:** LINE Messaging API (`@line/bot-sdk`)
* **AI Integration:** Google Generative AI (`@google/generative-ai`)
* **Environment Management:** `dotenv`

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

* [Node.js](https://nodejs.org/) installed on your machine.
* A LINE Official Account and Channel Access Token from the [LINE Developers Console](https://developers.line.biz/).
* A Gemini API Key from [Google AI Studio](https://aistudio.google.com/).
* [Ngrok](https://ngrok.com/) for exposing your local server to the internet.

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/yourusername/hewkaoo-linebot-ai.git](https://github.com/yourusername/hewkaoo-linebot-ai.git)
   cd hewkaoo-linebot-ai
