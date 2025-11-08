// sessionStorage.clear();

// JavaScript for Registration Logic
document.getElementById("registrationForm").addEventListener("submit", function (event) {
    event.preventDefault();
    console.log("button pressed")

    // Get form values
 
    const forename = document.getElementById("regForename").value;
    const surname = document.getElementById("regSurname").value;
    const username = document.getElementById("regUsername").value;
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;


    // Clear previous error messages
    document.getElementById("registrationMessage").textContent = "";

    // Basic validation
    if (password !== confirmPassword) {
        document.getElementById("registrationMessage").textContent = "Passwords do not match.";
        return;
    }

    if (username.length < 3 || password.length < 6) {
        document.getElementById("registrationMessage").textContent = "Username must be at least 3 characters and password at least 6 characters.";
        return;
    }



    let sqlQuery = `SELECT playerId FROM player WHERE username = '${username}'`;
    dbConfig.set("query", sqlQuery)

    executeDatabaseQuery(dbConfig, forename, surname, username, password);

});
let finalId;
async function executeDatabaseQuery(dbConfig, forename, surname, username, password) {


    try {
        let checkResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });
        let checkResult = await checkResponse.json();

        //If the username already exists in the database, an error is displayed. 
        if (checkResult.success && checkResult.data.length > 0) {
            document.getElementById("registrationMessage").textContent = "Username already exists.";
            return;
        }
    } catch (error) {
        console.error("Error checking for existing accounts:", error);
    }
        try {
            let insertAccessQuery = `INSERT INTO accessibility(textSize,boldText,darkMode)
            VALUES(0,0,0)`;
            dbConfig.set('query', insertAccessQuery);
            
            let accessibilityResponse = await fetch(dbConnectorUrl, {
                method: "POST",
                body: dbConfig
            });
    
            let createAccessResult = await accessibilityResponse.json();
            if(!createAccessResult.success){
                console.error("Failed to create accessibilityIs.", createInvResult);
            }
    
            console.log("accessibility created.");
    
            //try to get accessibilityId
            let getAccessibilityId = `SELECT accessibilityId FROM accessibility
            ORDER BY accessibilityId DESC LIMIT 1`;
            dbConfig.set('query', getAccessibilityId);
    
            let accessibilityIdResponse = await fetch(dbConnectorUrl, {
                method: "POST",
                body: dbConfig
            });
    
            let accessibilityId = await accessibilityIdResponse.json();
            console.log(accessibilityId.data[0].accessibilityId);
            finalId = accessibilityId.data[0].accessibilityId;
            console.log(finalId);
        } catch(error){
            console.log(error);
        }

    try {
        let insertQuery = `INSERT INTO player (forename,surname,userName,password,accessibilityId)
        VALUES ('${forename}','${surname}','${username}','${password}',${finalId});
        `;
        dbConfig.set('query', insertQuery);
        // console.log("Hello");

        let insertResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let insertResult = await insertResponse.json();
        console.log(insertResult);

        if (insertResult.success) {
            document.getElementById("registrationMessage").textContent = "Registration successful!";
            await new Promise(resolve => setTimeout(resolve, 2000));
            window.location.href = "login.html";
            document.getElementById("registrationForm").reset();
        } else {
            document.getElementById("registrationMessage").textContent = "Erro registering user.";
        }
    } catch (error) {
        console.error("Error registering user:", error);
    }
}
