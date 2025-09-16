import os
import google.generativeai as genai
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv() # Load environment variables from .env

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

# Configure Gemini API
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

@app.route('/chat', methods=['POST'])
def chat():
    user_prompt = request.json.get('prompt')
    if not user_prompt:
        return jsonify({"error": "No prompt provided"}), 400

    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        responses_with_queries = []
        conversation_context = ""

        for level in range(5):
            current_query_for_gemini = ""
            if level == 0:
                current_query_for_gemini = user_prompt
            else:
                # Append previous query and response to the conversation context
                last_level_data = responses_with_queries[level - 1]
                conversation_context += f"L{level}query: {last_level_data['query']}\n"
                conversation_context += f"L{level}response: {last_level_data['response']}\n"
                current_query_for_gemini = f"{user_prompt}\n{conversation_context}"
            
            # Send current query to Gemini
            gemini_response = model.generate_content(current_query_for_gemini)
            
            # Extract text from response (handle potential content blocks)
            response_text = ""
            if gemini_response.parts:
                response_text = "".join([part.text for part in gemini_response.parts])
            else:
                response_text = str(gemini_response.text)

            responses_with_queries.append({"query": current_query_for_gemini, "response": response_text})
            
            # Set the current response as the previous response for the next iteration
            previous_response = response_text

        return jsonify({"multi_level_responses": responses_with_queries})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
