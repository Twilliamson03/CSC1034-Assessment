const table = document.getElementById("stats-table")
const databaseValues = document.getElementById("data");
const login = document.getElementById("login");
const change = document.getElementById("change");
const home = document.getElementById("home");
playerId = sessionStorage.getItem("playerId");

async function retrieveData(queryExtra){
    let getData = "SELECT player.playerId, player.userName, archiveId, duration, wayCompleted, noOfDeaths, itemsCollected,bbHighscore FROM archiveGame INNER JOIN player ON archiveGame.playerId = player.playerId";
    // If there is extra to add to the query it is appended here.
    if (queryExtra){
        getData += ` ${queryExtra}`;
    }

    // Logs query sent to database
    console.log(getData)
    dbConfig.set('query',getData);
    try{
        let response = await fetch(dbConnectorUrl,{
            method: 'POST',
            body: dbConfig
        });
        let results = await response.json();
        //let resultsDiv = databaseValues;
        //resultsDiv.innerHTML="";
        if (results.error) {
            console.log(results.error.toString());
            //resultsDiv.innerHTML = `<p style="color:red;">${results.error}</p>`;
        }
        // if(results.data){
        //     resultsDiv.innerHTML  = `<pre>${JSON.stringify(results.data, null, 4)}</pre>`;
        // }
        console.log(results);
        return results;
    }catch (error){
        console.log("error");
    }
}

if (playerId == null){
    change.classList.add("hidden");
    home.classList.add("hidden");
}
else{
    login.classList.add("hidden");
}

login.addEventListener("click", () =>{
    if (!playerId)
        window.location.href="login.html";
})
change.addEventListener("click", () =>{
    window.location.href="login.html";
})
home.addEventListener("click", () =>{
    window.location.href="welcome.html";
})

// calls the retrival function and the popluates the table using the array of objects, similar to how the text and buttons are called
 async function createTableFromData(queryExtra){
    table.innerHTML = `<tr>
                        <th>Username</th>
                        <th>Run Through</th>
                        <th>Duration</th>
                        <th>Way completed</th>
                        <th>No Of Deaths</th>
                        <th>Items Collected</th>
                        <th>BasketBall Score</th>
                    </tr>`;
                    
    let data = await retrieveData(queryExtra);
    data.data.forEach(row => {
        let username = row.userName;
        let gameID = row.archiveId;
        let timeTaken = row.duration;
        let method = row.wayCompleted;
        let dies = row.noOfDeaths;
        let items = row.itemsCollected;
        let highScore = row.bbHighscore;
        
        table.innerHTML += `<tr>
                            <td>${username}</td>
                            <td>${gameID}</td>
                            <td>${timeTaken}</td>
                            <td>${method}</td>
                            <td>${dies}</td>
                            <td>${items}</td>
                            <td>${highScore}</td>
                        </tr>`
    });
}

// When coming from prisonBreak it will load the stats of the last game
document.addEventListener("DOMContentLoaded", ()=>{
    printSessionStorage();
    let params = new URLSearchParams(window.location.search);
    let comeFromGame = params.get("game");
    playerId = sessionStorage.getItem("playerId");
    console.log(comeFromGame === "true" && playerId !== "")
    if (comeFromGame === "true" && playerId !== ""){
        createTableFromData(`WHERE player.playerId = ${playerId} ORDER BY archiveId DESC LIMIT 1`);
        document.getElementById("mostRecent").checked = true;
    }
    else if (comeFromGame === "true") {
        window.location.href = "stats.html";
    }
    else{
        createTableFromData();
    }
})

// All to do with query searching
document.addEventListener("DOMContentLoaded", () =>{
    printSessionStorage();
    document.getElementById("search-form").addEventListener("submit", function (event) {
    event.preventDefault();
    let orderBy = document.getElementById("orderBy").value;
    let asc = document.getElementById("asc").value;
    let whatStats = document.querySelector('input[name="stats"]:checked').value;;
    let midString = "WHERE ";
    console.log(whatStats);
    switch(whatStats){
        case "1": 
            midString+="";
            break;
        case "2":
        if(sessionStorage.getItem('playerId')===null){
            alert("Sign in to see personal stats.")
            document.getElementById("global").checked = true;
            break;
        }    
        midString +=` player.playerId = ${sessionStorage.getItem("playerId")}`;
        break;
        case "3":
            if(sessionStorage.getItem("playerId")===null){
            alert("Sign in to see personal stats.")
            document.getElementById("global").checked = true;
            break;
        }    
        midString += ` player.playerId = ${sessionStorage.getItem("playerId")} ORDER BY archiveId DESC LIMIT 1`;
        createTableFromData(midString);
        return;
    
    }
    console.log(midString);
    let endString = " ORDER BY "
    switch (orderBy){
        case "default":
            endString += "archiveId";
            break;
        case "time":
            endString += "duration";
            break;
        case "deaths":
            endString += "noOfDeaths";
            break;
        case "itemsCollected":
            endString += "itemsCollected";
            break;
        case "BasketBallScore":
            endString += "bbHighscore";
            break;
    }
    let finalString = "";
    if (asc != "asc")
        endString += " DESC";
    if(midString.length>6){
        finalString += midString;
    }
    if(endString.length>9){
        finalString += endString;
    }
    createTableFromData(finalString);

} )
})

