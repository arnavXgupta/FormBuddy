// options/options.js
document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('detailsForm').addEventListener('submit', saveOptions);

function saveOptions(e) {
    e.preventDefault();
    const status = document.getElementById('status');

    // Save API Key in local storage for better security
    const apiKey = document.getElementById('apiKey').value;
    chrome.storage.local.set({ apiKey: apiKey }, () => {
        console.log('API Key saved.');
    });

    // Save user details in sync storage
    const userDetails = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        gender: document.getElementById('gender').value,
        dob: document.getElementById('dob').value,
        college: document.getElementById('college').value,
        degree: document.getElementById('degree').value,
        branch: document.getElementById('branch').value,
        cgpa: document.getElementById('cgpa').value,
        gradYear: document.getElementById('gradYear').value,
        backlogs: document.getElementById('backlogs').value,
        tenthPercentage: document.getElementById('tenthPercentage').value,
        twelfthPercentage: document.getElementById('twelfthPercentage').value,
        resumeLink: document.getElementById('resumeLink').value,
        linkedin: document.getElementById('linkedin').value,
        github: document.getElementById('github').value,
        portfolio: document.getElementById('portfolio').value,
        skills: document.getElementById('skills').value,
        locations: document.getElementById('locations').value,
    };

    chrome.storage.sync.set({ userDetails }, () => {
        status.textContent = 'Details and API Key saved successfully!';
        status.style.opacity = '1';
        setTimeout(() => {
            status.style.opacity = '0';
        }, 3000);
    });
}

function restoreOptions() {
    // Restore API Key
    chrome.storage.local.get('apiKey', (data) => {
        if (data.apiKey) {
            document.getElementById('apiKey').value = data.apiKey;
        }
    });

    // Restore User Details
    chrome.storage.sync.get('userDetails', (data) => {
        if (data.userDetails) {
            const details = data.userDetails;
            for (const key in details) {
                const element = document.getElementById(key);
                if (element) {
                    element.value = details[key] || ''; // Ensure null/undefined becomes empty string
                }
            }
        }
    });
}

