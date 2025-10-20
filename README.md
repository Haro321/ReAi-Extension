# AI Chat Assistant (Chrome Extension)

**Version:** 1.0

**Author:** Ali Bashar

**Date:** 2025-10-20

## 1. Objective

This project is a Google Chrome Extension that allows users to seamlessly interact with an AI chatbot on any webpage. The extension provides a simple and convenient pop-up interface for quick access to AI-powered conversations without needing to navigate away from the current tab.

## 2. Features

* **Instant Chat Interface**: A clean and simple UI for chatting with the AI.
* **Persistent History**: Your conversation is saved locally, so you can pick up where you left off.
* **Fixed AI Model**: Utilizes the powerful `Qwen/Qwen3-Next-80B-A3B-Instruct` model for all responses.
* **Light/Dark Theme**: Toggle between light and dark modes for comfortable viewing.
* **Copy Responses**: Easily copy the AI's messages to your clipboard with a single click.
* **Typing Indicator**: A visual indicator lets you know when the AI is processing your request.
* **Robust Error Handling**: Displays user-friendly messages if an API request fails.

## 3. Technical Details

* **Frontend**: Built with vanilla HTML, CSS, and JavaScript.
* **Platform**: Chrome Extension (Manifest V3).
* **API Endpoint**: `POST https://chat.typegpt.net/api/openai/v1/chat/completions`
    * Note: This API endpoint does not require an authentication key.

## 4. How to Install

1.  **Download the Files**: Make sure you have the following files in a single folder:
    * `manifest.json`
    * `popup.html`
    * `popup.js`
2.  **Open Chrome Extensions**: Open Google Chrome and navigate to `chrome://extensions`.
3.  **Enable Developer Mode**: In the top-right corner of the extensions page, toggle on "Developer mode".
4.  **Load the Extension**:
    * Click the "Load unpacked" button that appears on the top-left.
    * Select the folder containing the extension files.
5.  **Use the Extension**: The AI Chat Assistant icon will appear in your Chrome toolbar. Click it to start chatting!

## 5. File Structure

* `manifest.json`: The core configuration file for the Chrome Extension. It defines the extension's name, version, permissions, and popup file.
* `popup.html`: Contains the HTML structure and CSS styling for the extension's user interface.
* `popup.js`: The main logic file. It handles user input, API communication, DOM manipulation, and state management using `chrome.storage`.

## 6. Roadmap / To-Do List

This is a list of potential improvements and features to be added in future versions.

#### 🚀 Feature Enhancements

* **Implement Streaming Responses**: Modify the API call to handle `stream: true` to make the AI's response appear word-by-word.
* **"Clear Conversation" Button**: Add a button to the header to delete the current chat history.
* **"Stop Generating" Button**: While the AI is responding, display a "Stop" button to terminate the request.
* **Markdown & Code Rendering**: Use a library like `marked.js` to properly render Markdown formatting in responses.
* **Export Chat**: Add a feature to export the current conversation as a `.txt` or `.md` file.

#### ✨ UX/UI Improvements

* **Refine Visual Design**: Improve spacing, fonts, and add subtle animations for new messages.
* **Better Visual Feedback**: Animate the "Copy" button to provide clearer feedback (e.g., "Copied!").
* **Improved Accessibility**: Add ARIA attributes to elements to improve screen reader support and ensure keyboard navigability.

#### 🛠️ Code & Performance

* **Code Refactoring**: Break down `popup.js` into smaller, more focused modules for better readability.
* **Enhanced Error Handling**: Handle different API error codes (e.g., 404, 500, rate limits) more gracefully.
* **Performance Optimization**: For very long conversations, limit the number of messages rendered in the DOM to prevent UI lag.