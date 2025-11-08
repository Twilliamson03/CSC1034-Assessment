sessionStorage.clear();

function toggleForms(){
    document.getElementById("loginContainer").classList.toggle("hidden");
    document.getElementById("registerContainer").classList.toggle("hidden");
}

document.getElementById("loginForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;
    
    //Checks the database to see if a matching username and password can be found.
    

    let getforename = `SELECT forename FROM player WHERE userName = '${username}'`;
    //Checks the database to see if a matching username can be found.
            dbConfig.set('query', getforename);
    
            let getforenameresponce = await fetch(dbConnectorUrl, {
                method: "POST",
                body: dbConfig
            });
    
            let getforenameresult = await getforenameresponce.json();
            let forename = getforenameresult.data[0].forename;
            console.log(forename);

    let sqlQuery =
    `SELECT playerId,userName,forename, password FROM player
    WHERE userName = '${username}' AND password = '${password}'`;
    dbConfig.set('query', sqlQuery);

    try {
        let response = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
             });
            let result = await response.json();

            if (result.success && result.data.length > 0) {
                let user = result.data[0];
                sessionStorage.setItem("playerId", user.playerId);
                sessionStorage.setItem("userName", user.userName); // Store the username in sessionStorage
                sessionStorage.setItem("forename", forename);
                // loadGame();
                window.location.href = "\welcome.html";
                } else {
                document.getElementById("loginMessage").textContent = "Invalid username or password.";
            }
            
        } catch (error) {
        console.error("Error completing login:", error);
    }

    
});




