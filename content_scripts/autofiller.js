(function() {
    'use strict';

    function showNotification(message, duration = 5000) {
        const existingNotification = document.querySelector('.form-buddy-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = 'form-buddy-notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.remove();
        }, duration);
    }

    async function getAutofillPlanFromLLM(labels, availableDataKeys, apiKey) {
        const model = 'gemini-2.5-flash-preview-05-20';
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        const systemPrompt = `
You are an intelligent form-filling assistant. Your task is to match a list of form labels to a predefined set of user data fields.
Analyze each label semantically and determine which user data field is the most appropriate match.
The available user data fields are: [${availableDataKeys.join(', ')}].

Respond ONLY with a valid JSON array of objects. Each object in the array must have two properties:
1.  "label": The exact, original form label you are matching.
2.  "match": The corresponding user data field from the available list.

If a label does not have a clear or confident match, set its "match" property to null. Do not invent new fields. Your entire response must be only the JSON array.
`;
        
        const userPrompt = `Here are the form labels to analyze: ${JSON.stringify(labels)}`;

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: userPrompt }] }],
                    systemInstruction: { parts: [{ text: systemPrompt }] },
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(`API Error: ${error.error.message}`);
            }

            const result = await response.json();
            const rawText = result.candidates[0].content.parts[0].text;
            
            const jsonText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(jsonText);

        } catch (error) {
            console.error("Form Buddy: LLM analysis failed.", error);
            showNotification(`Form Buddy AI Error: ${error.message}`);
            return []; 
        }
    }


    function executeAutofillPlan(plan, userDetails) {
        let fieldsFilled = 0;
        const allQuestions = document.querySelectorAll('div[role="listitem"]');

        plan.forEach(action => {
            if (!action.match || !userDetails[action.match]) {
                return;
            }

            const valueToFill = userDetails[action.match];
            
            for (const question of allQuestions) {
                const labelNode = question.querySelector('span');
                if (labelNode && labelNode.innerText.trim() === action.label) {
                    
                    let inputFoundAndFilled = false;

                    const checkboxOptions = question.querySelectorAll('div[role="checkbox"]');
                    if (checkboxOptions.length > 0 && typeof valueToFill === 'string' && valueToFill.includes(',')) {
                        let atLeastOneClicked = false;
                        const valuesToSelect = valueToFill.split(',').map(s => s.trim().toLowerCase());
                        checkboxOptions.forEach(option => {
                            const optionLabel = option.innerText.trim().toLowerCase();
                            if (valuesToSelect.includes(optionLabel)) {
                                option.click();
                                option.classList.add('form-buddy-filled');
                                atLeastOneClicked = true;
                            }
                        });
                        if (atLeastOneClicked) {
                            inputFoundAndFilled = true;
                        }
                    }

                    if (!inputFoundAndFilled) {
                        const radioOptions = question.querySelectorAll('div[role="radio"]');
                        if (radioOptions.length > 0) {
                            let bestMatch = null;
                            for (const option of radioOptions) {
                                const optionText = option.innerText.toLowerCase().trim();
                                const valueText = valueToFill.toLowerCase().trim();
                                
                                if (optionText === valueText) {
                                    bestMatch = option;
                                    break; 
                                }
                                if (optionText.includes(valueText)) {
                                    bestMatch = option;
                                }
                            }
                            
                            if (bestMatch) {
                                bestMatch.click();
                                const container = bestMatch.closest('.appsMaterialWizToggleRadiogroupElContainer');
                                if (container) container.classList.add('form-buddy-filled');
                                inputFoundAndFilled = true;
                            }
                        }
                    }

                    if (!inputFoundAndFilled) {
                        const textInput = question.querySelector('input[type="text"], textarea');
                        if (textInput) {
                            textInput.value = valueToFill;
                            textInput.classList.add('form-buddy-filled');
                            inputFoundAndFilled = true;
                        }
                    }

                    if (inputFoundAndFilled) {
                        fieldsFilled++;
                        break; 
                    }
                }
            }
        });

        if (fieldsFilled > 0) {
            showNotification(`Form Buddy AI successfully filled ${fieldsFilled} fields!`);
        } else {
            showNotification(`Form Buddy AI analyzed the form but found no matching fields to fill.`);
        }
    }


    // --- MAIN SCRIPT EXECUTION ---
    async function main() {
        const { apiKey } = await chrome.storage.local.get('apiKey');
        const { userDetails } = await chrome.storage.sync.get('userDetails');

        if (!apiKey) {
            showNotification('Form Buddy: Please set your Gemini API Key in the options page for AI features.');
            return;
        }
        if (!userDetails || Object.keys(userDetails).filter(k => userDetails[k]).length === 0) {
            showNotification('Form Buddy: Please set your details in the options page first!');
            return;
        }

        showNotification('Form Buddy AI is analyzing the form...');

        const allQuestions = document.querySelectorAll('div[role="listitem"]');
        const labels = Array.from(allQuestions)
            .map(q => q.querySelector('span')?.innerText.trim())
            .filter((label, index, self) => label && self.indexOf(label) === index);

        if (labels.length === 0) {
            showNotification('Form Buddy: Could not find any form fields to analyze.');
            return;
        }

        const availableDataKeys = Object.keys(userDetails).filter(key => userDetails[key]); // Only include keys with values
        const plan = await getAutofillPlanFromLLM(labels, availableDataKeys, apiKey);
        
        if (plan && plan.length > 0) {
            executeAutofillPlan(plan, userDetails);
        }
    }

    setTimeout(main, 1500);

})();