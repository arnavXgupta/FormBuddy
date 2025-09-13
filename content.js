// content.js
chrome.storage.sync.get('userDetails', (data) => {
    if (data.userDetails) {
        const myDetails = data.userDetails;
        const fieldMappings = [
            ['fullname', ['Full Name', 'Candidate Name', 'given name', 'name', 'Student full name']],
            ['firstName', ['first name', 'firstname', 'given name']],
            ['lastName', ['last name', 'surname', 'family name']],
            ['rollno', ['roll no', 'roll number', 'student id', 'student number', 'Registration Number']],
            ['email', ['email address', 'email id', 'e-mail', 'Email', 'Email ID', 'Email Address']],
            ['phone', ['phone', 'mobile number', 'contact no', 'Contact Number']],
            ['gender', ['gender']],
            ['dob', ['date of birth', 'dob', 'birth date']],
            ['college', ['college', 'university', 'institution name', 'college name', 'school name']],
            ['degree', ['degree', 'qualification']],
            ['branch', ['branch', 'department', 'major', 'specialization']],
            ['cgpa', ['cgpa', 'cumulative grade', 'current gpa']],
            ['gradYear', ['graduation year', 'year of passing', 'completion year']],
            ['backlogs', ['backlogs', 'active backlogs']],
            ['tenthPercentage', ['10th percentage', '10th grade', 'ssc %', '10th %']],
            ['twelfthPercentage', ['12th percentage', '12th grade', 'hsc %']],
            ['resumeLink', ['resume', 'cv link', 'curriculum vitae']],
            ['linkedin', ['linkedin profile', 'linkedin url']],
            ['github', ['github profile', 'github url']],
            ['portfolio', ['portfolio', 'personal website', 'website url']],
        ];

        fillTheForm(myDetails, fieldMappings);
    } else {
        console.log("Form Buddy: No details found. Please set them in the extension options.");
    }
});

function fillTheForm(details, mappings) {
    console.log("Form Buddy is running!");

    mappings.forEach(([key, labels]) => {
        const value = details[key];
        if (value) {
            labels.forEach(label => {
                const input = document.querySelector(`input[aria-label="${label}"], textarea[aria-label="${label}"]`);
                if (input) {
                    input.value = value;
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                }
            });
        }
    });
}