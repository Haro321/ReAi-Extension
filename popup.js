document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const chatWindow = document.getElementById('chatWindow');
    const messageForm = document.getElementById('messageForm');
    const messageInput = document.getElementById('messageInput');
    const themeToggle = document.getElementById('themeToggle');
    const sendButton = document.getElementById('sendButton');

    // State
    let conversationHistory = [];
    let isWaitingForResponse = false;

    /**
     * Initializes the chat application.
     */
    const initializeApp = () => {
        chrome.storage.local.get(['theme'], (result) => {
            if (result.theme === 'dark') {
                document.body.classList.add('dark-theme');
                themeToggle.textContent = '☀️';
            }
        });

        chrome.storage.local.get('conversationHistory', (result) => {
            if (result.conversationHistory && result.conversationHistory.length > 0) {
                conversationHistory = result.conversationHistory;
                renderConversation();
            } else {
                const welcomeMessage = {
                    role: 'assistant',
                    content: 'Hello! How can I help you today?'
                };
                conversationHistory = [welcomeMessage];
                addMessageToDOM(welcomeMessage);
            }
        });
    };

    /**
     * Renders the entire conversation history to the DOM.
     */
    const renderConversation = () => {
        chatWindow.innerHTML = '';
        conversationHistory.forEach(msg => addMessageToDOM(msg));
    };

    /**
     * Adds a single message to the chat window.
     * @param {{role: 'user' | 'assistant', content: string}} message - The message object.
     * @param {boolean} isError - Optional flag for styling error messages.
     */
    const addMessageToDOM = (message, isError = false) => {
        const messageWrapper = document.createElement('div');
        messageWrapper.className = `message ${message.role === 'user' ? 'user-message' : 'bot-message'}`;
        if (isError) {
            messageWrapper.classList.add('error');
        }

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';

        const messageText = document.createElement('p');
        messageText.className = 'message-text';
        messageText.textContent = message.content;
        messageContent.appendChild(messageText);

        messageWrapper.appendChild(messageContent);

        if (message.role === 'assistant' && !isError) {
            const messageActions = document.createElement('div');
            messageActions.className = 'message-actions';
            
            const copyButton = document.createElement('button');
            copyButton.className = 'copy-btn';
            copyButton.title = 'Copy response';
            copyButton.innerHTML = '📋';
            copyButton.onclick = () => {
                navigator.clipboard.writeText(message.content).then(() => {
                    copyButton.innerHTML = '✅';
                    setTimeout(() => { copyButton.innerHTML = '📋'; }, 2000);
                });
            };
            messageActions.appendChild(copyButton);
            messageWrapper.appendChild(messageActions);
        }

        chatWindow.appendChild(messageWrapper);
        chatWindow.scrollTop = chatWindow.scrollHeight;
    };
    
    /**
     * Adds or removes the typing indicator from the chat.
     */
    const toggleTypingIndicator = (show) => {
        let indicator = chatWindow.querySelector('.typing-indicator');
        if (show) {
            if (!indicator) {
                indicator = document.createElement('div');
                indicator.className = 'message bot-message typing-indicator';
                indicator.innerHTML = `<div class="message-content">
                    <span></span><span></span><span></span>
                </div>`;
                chatWindow.appendChild(indicator);
                chatWindow.scrollTop = chatWindow.scrollHeight;
            }
        } else {
            if (indicator) {
                chatWindow.removeChild(indicator);
            }
        }
    };

    /**
     * Saves the current conversation history to chrome.storage.
     */
    const saveConversation = () => {
        const limitedHistory = conversationHistory.slice(-50);
        chrome.storage.local.set({ conversationHistory: limitedHistory });
    };

    /**
     * Handles the form submission to send a user message.
     */
    const handleSendMessage = (e) => {
        e.preventDefault();
        const userText = messageInput.value.trim();

        if (userText && !isWaitingForResponse) {
            const userMessage = { role: 'user', content: userText };
            conversationHistory.push(userMessage);
            addMessageToDOM(userMessage);
            saveConversation();
            
            messageInput.value = '';
            messageInput.style.height = 'auto';

            getAiResponse();
        }
    };

    /**
     * Fetches a response from the AI API.
     */
    const getAiResponse = async () => {
        const API_URL = "https://chat.typegpt.net/api/openai/v1/chat/completions";
        isWaitingForResponse = true;
        sendButton.disabled = true;
        toggleTypingIndicator(true);

        const payload = {
            messages: conversationHistory.map(({ role, content }) => ({ role, content })),
            stream: false,
            model: "Qwen/Qwen3-Next-80B-A3B-Instruct",
            temperature: 1,
            presence_penalty: 0,
            frequency_penalty: 0,
            top_p: 1,
            max_tokens: 4000
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorBody = await response.text();
                throw new Error(`HTTP error! Status: ${response.status} ${response.statusText}. Body: ${errorBody}`);
            }

            const data = await response.json();
            const botResponse = data.choices[0]?.message?.content?.trim();

            if (botResponse) {
                const botMessage = { role: 'assistant', content: botResponse };
                conversationHistory.push(botMessage);
                addMessageToDOM(botMessage);
                saveConversation();
            } else {
                throw new Error("Invalid response format from API.");
            }

        } catch (error) {
            console.error("Error fetching AI response:", error);
            const errorMessage = {
                role: 'assistant',
                content: `Error: The request failed. This may be a CORS issue or an API problem. Please check the extension console for details.\n(${error.message})`
            };
            addMessageToDOM(errorMessage, true);
        } finally {
            toggleTypingIndicator(false);
            isWaitingForResponse = false;
            sendButton.disabled = false;
        }
    };
    
    // Event Listeners
    messageForm.addEventListener('submit', handleSendMessage);
    
    messageInput.addEventListener('input', () => {
        messageInput.style.height = 'auto';
        messageInput.style.height = (messageInput.scrollHeight) + 'px';
    });

    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    });

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        themeToggle.textContent = isDark ? '☀️' : '🌙';
        chrome.storage.local.set({ theme: isDark ? 'dark' : 'light' });
    });

    // Initialize
    initializeApp();
});

