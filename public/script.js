document.addEventListener('DOMContentLoaded', () => {
    const captchaImg = document.getElementById('captchaImage');
    const searchBtn = document.getElementById('searchButton');
    const resultDiv = document.getElementById('result');
    let captchaId;

    function loadCaptcha() {
        fetch('/generate-captcha')
            .then(res => res.json())
            .then(data => {
                if (data.captcha) {
                    captchaId = data.id;
                    captchaImg.src = `data:image/jpg;base64,${data.captcha}`;
                }
            });
    }

    loadCaptcha();
    captchaImg.onclick = loadCaptcha;

    searchBtn.addEventListener('click', async () => {
        const epicVal = document.getElementById('epicIdInput').value.trim();
        const capVal = document.getElementById('captchaInput').value.trim();

        if (!epicVal || !capVal) return alert("Bhai, EPIC aur Captcha fill karo!");

        resultDiv.innerHTML = "<div class='loading'>Searching Records...</div>";

        try {
            const response = await fetch('/search-by-epic', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    isPortal: true,
                    epicNumber: epicVal.toUpperCase(),
                    captchaId: captchaId,
                    captchaData: capVal,
                    securityKey: 'na'
                })
            });

            const data = await response.json();

            if (data && data.length > 0) {
                renderTable(data);
            } else {
                resultDiv.innerHTML = "<p class='error-text'>Koi record nahi mila! Captcha check karein.</p>";
                loadCaptcha();
            }
        } catch (error) {
            resultDiv.innerHTML = "<p class='error-text'>Connection Error! Check Server.</p>";
        }
    });

    function renderTable(dataList) {
        let tableHtml = `
            <div class="result-section">
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>S. NO.</th>
                                <th>Epic Number</th>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Relative Name</th>
                                <th>State</th>
                                <th>District</th>
                                <th>Assembly</th>
                                <th>Part</th>
                                <th>Polling Station</th>
                                <th>Part Serial</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

        dataList.forEach((item, index) => {
            const info = item.content;
            tableHtml += `
                <tr>
                    <td class="sticky-col">${index + 1}</td>
                    <td class="bold-text">${info.epicNumber}</td>
                    <td>
                        <div class="name-box">
                            <b>${info.applicantFirstName}</b>
                            <span class="hindi-text">${info.applicantFirstNameL1 || ''}</span>
                        </div>
                    </td>
                    <td>${info.age}</td>
                    <td>
                        <div class="name-box">
                            ${info.relativeFullName || info.relationName}
                            <span class="hindi-text">${info.relativeFullNameL1 || info.relationNameL1 || ''}</span>
                        </div>
                    </td>
                    <td>${info.stateName}</td>
                    <td>${info.districtValue}</td>
                    <td>${info.asmblyName}</td>
                    <td>${info.partNumber}</td>
                    <td class="ps-width">${info.psbuildingName}</td>
                    <td>${info.partSerialNumber}</td>
                </tr>
            `;
        });

        tableHtml += `</tbody></table></div></div>`;
        resultDiv.innerHTML = tableHtml;
    }
});