document.addEventListener('DOMContentLoaded', () => {
    const promptInput = document.getElementById('prompt-input');
    const sendButton = document.getElementById('send-button');
    const responseArea = document.getElementById('response-area');
    const closeButton = document.getElementById('close-button');

    if (closeButton) {
        closeButton.addEventListener('click', () => {
            window.close(); // Closes the side panel
        });
    }

    sendButton.addEventListener('click', sendPrompt);
    promptInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendPrompt();
        }
    });

    async function sendPrompt() {
        const prompt = promptInput.value.trim();
        if (!prompt) return;

        responseArea.innerHTML = ''; // Clear previous responses
        promptInput.value = 'Generating responses...';
        promptInput.disabled = true;
        sendButton.disabled = true;

        try {
            const response = await fetch('http://localhost:5000/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt: prompt })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to get AI response.');
            }

            const data = await response.json();

            console.log('Received multi-level responses:', data.multi_level_responses); // Log the received responses

            // Display multi-level responses
            for (let i = 0; i < data.multi_level_responses.length; i++) {
                const level = i + 1;
                const levelData = data.multi_level_responses[i];
                const responseDiv = document.createElement('div');
                responseDiv.classList.add('response-level');
                responseDiv.innerHTML = `<strong>Level ${level} Query:</strong> ${levelData.query}<br><strong>Level ${level} Response:</strong> ${levelData.response}`;
                responseArea.appendChild(responseDiv);
                responseArea.scrollTop = responseArea.scrollHeight; // Scroll to bottom
                console.log(`Displayed Level ${level} query and response.`); // Log each display action
                await new Promise(r => setTimeout(r, 500)); // Small delay for visual effect
            }

        } catch (error) {
            console.error('Error:', error);
            responseArea.innerHTML = `<div class="response-level" style="color: red;"><strong>Error:</strong> ${error.message}</div>`;
        } finally {
            promptInput.value = '';
            promptInput.disabled = false;
            sendButton.disabled = false;
            promptInput.focus();
        }
    }
});
