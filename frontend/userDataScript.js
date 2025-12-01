async function uploadFile() {
    let csvFile = document.getElementById('csvFile').files[0];

    let formData = new FormData();

    formData.append("file", csvFile);
    console.log("csvFile: ", formData);

    let res = await fetch(`http://localhost:8080/files/api/upload-file`, {
        method: 'POST',
        body: formData
    });

    console.log(res);
    console.log(res.data);

    alert("File Uploaded Successfully.");
    loadUsers();
};

async function loadUsers() {
    let res = await fetch(`http://localhost:8080/files/api/users`);

    let users = await res.json();

    // Create dynamic table when user uploadfile
    let usersList = "";
    users.forEach((u) => {
        usersList += `
      <tr>
        <td><input type="checkbox" class="userCheck" value="${u._id}"></td>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.message}</td>
      </tr>
    `;
    });

    document.getElementById("usersList").innerHTML = usersList;
}

function selectAllFun() {
    let allUsers = document.querySelectorAll(".userCheck");
    allUsers.forEach(c => c.checked = document.getElementById('selectAllCheckbox').checked);
}

async function convertPdfFun() {
    await fetch("http://localhost:8080/files/api/generate-pdf");
    alert("CSV File convert into PDF File.");
}

async function sendEmailFun() {
    let selectedUsers = [...document.querySelectorAll(".userCheck:checked")].map(c => c.value);

    await fetch("http://localhost:8080/files/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedUsers })
    });

    alert("Email Sending Successfully.");
}

function downloadZipFun() {
    window.location.href = "http://localhost:8080/files/api/download-zip";
}

loadUsers();