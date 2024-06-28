document.addEventListener('DOMContentLoaded', () => {
    const captchaImage = document.getElementById('captchaImage');
    const searchButton = document.getElementById('searchButton');
    const captchaInput = document.getElementById('captchaInput');
    const epicIdInput = document.getElementById('epicIdInput');
    const resultDiv = document.getElementById('result');
    let captchaId;
  
    // Fetch captcha on page load
    fetch('/generate-captcha')
      .then(response => response.json())
      .then(data => {
        if (data.status === 'Success') {
          captchaId = data.id;
          captchaImage.src = 'data:image/jpg;base64,' + data.captcha;
        } else {
          resultDiv.textContent = 'Error generating captcha';
        }
      })
      .catch(error => {
        console.error('Error:', error);
        resultDiv.textContent = 'Error generating captcha';
      });
  
    // Handle search button click
    searchButton.addEventListener('click', () => {
      const captchaData = captchaInput.value;
      const epicNumber = epicIdInput.value;
  
      if (!captchaData || !epicNumber) {
        resultDiv.textContent = 'Please fill in all fields';
        return;
      }
  
      const payload = {
        isPortal: true,
        epicNumber,
        captchaId,
        captchaData,
        securityKey: 'na'
      };
  
      fetch('/search-by-epic', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(response => response.json())
        .then(data => {
          resultDiv.textContent = JSON.stringify(data, null, 2);
        })
        .catch(error => {
          console.error('Error:', error);
          resultDiv.textContent = 'Error searching by EPIC ID';
        });
    });
  });
  