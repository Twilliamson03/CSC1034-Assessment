//This function should be called when the user clicks save and exit at any point in the game
playerId = sessionStorage.getItem("playerId");
async function saveGame() {
    try {
        gameId = sessionStorage.getItem("gameId");
        currentRoom = sessionStorage.getItem("currentRoom");
        deaths = sessionStorage.getItem("deaths");
        bbScore = sessionStorage.getItem("bbScore");
        let gameTime = secondsToDate(sessionStorage.getItem("currentTime"));
        console.log("gameId ",gameId, "saved in the ",currentRoom, "room");
        let updateGameQuery = `UPDATE game
        SET savePoint = "${currentRoom}", noOfDeaths = "${deaths}", bbHighscore = "${bbScore}", duration = '${gameTime}'
        WHERE gameId = ${gameId}`;
        dbConfig.set('query', updateGameQuery);
    
        let updateGameResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let updateGameResult = await updateGameResponse.json();

        if (updateGameResult.success){
            console.log("Game saved successfully");
        } else{
            console.error("Error saving game.", updateGameResult);
        }
    } catch (error) {
        console.error("Error saving game:", error);
    }

    try {
        inventory = JSON.parse(sessionStorage.getItem('inventory'));
        inventoryId = sessionStorage.getItem("inventoryId");
        let updateInvQuery = `UPDATE inventory
        SET canteenGang = ${inventory[0].collected}, courtyardGang = ${inventory[1].collected}, gangWeapons = ${inventory[2].collected}, rockSpud = ${inventory[3].collected}, keyCard  = ${inventory[4].collected}, disguiseKey = ${inventory[5].collected}, carKey = ${inventory[6].collected}, pbCanteenTray = ${inventory[7].collected}, pbArmouryKey = ${inventory[8].collected}, painKillers = ${inventory[9].collected}
        WHERE inventoryId = ${inventoryId}`;
        dbConfig.set('query', updateInvQuery);

        let updateInvResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let updateInvResult = await updateInvResponse.json();

        if (updateInvResult.success){
            console.log("Inventory saved successfully")

        } else {
            console.error("Error saving inventory.", updateInvResult);
        }
    } catch (error) {
        console.error("Error saving inventory.", error);
    }
    
}

function createEmptyInv(){
    inventory = [{ //index 0
        itemName: "canteenGang", 
        collected: 0
    },
    { //index 1
        itemName: "courtyardGang", 
        collected: 0
    },
    { //index 2
        itemName: "gangWeapons", 
        collected: 0
    },
    { //index 3
        itemName: "rockSpud",
        collected: 0
    },
    { //index 4
        itemName: "keyCard",
        collected: 0
    },
    { //index 5
        itemName: "disguiseKey",
        collected: 0
    },
    { //index 6
        itemName: "carKey",
        collected: 0
    },
    { //index 7
        itemName: "pbCanteenTray",
        collected: 0
    },
    { //index 8
        itemName: "pbArmouryKey",
        collected: 0
    },
    {//index 9
        itemName:"painKillers",
        collected: 0
    }]
    sessionStorage.setItem("inventory", JSON.stringify(inventory));
}

//Creates a game and sets sessionStorage + values on the database
async function createGame() { 
    //Creates a record in the game table
    try {
        let insertGameQuery = `INSERT INTO game(playerId)
        VALUES(${playerId})`;
        dbConfig.set('query', insertGameQuery);

        let createGameResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let createGameResult = await createGameResponse.json();
        if (!createGameResult.success) {
            console.error("Failed to create a game.", createGameResult);
            return;
        }
        console.log("Game created.");
        
        //Attempt to get the auto created gameId
        let selectGameQuery = `SELECT gameId FROM game
        WHERE playerId = ${playerId}
        ORDER BY startedAt DESC LIMIT 1`;
        dbConfig.set('query', selectGameQuery);

        let gameIdFetchResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let gameIdFetchResult = await gameIdFetchResponse.json();

        if (gameIdFetchResult.success && gameIdFetchResult.data.length > 0) {
            sessionStorage.setItem("gameId", gameIdFetchResult.data[0].gameId);
            gameId = sessionStorage.getItem("gameId");
            console.log("Latest gameId successfully retrieved.", gameId);
        }
        else{
            console.error("Failed to retrieve latest gameId", gameIdFetchResult);
        }
    } catch(error){
        console.error("Error creating game:", error);
    }
    await createEmptyInv();
    await createInventoryInDB();
    
    sessionStorage.setItem("deaths", "0");
    sessionStorage.setItem("timerRunning", "true");
    sessionStorage.setItem("currentTime", "0");
    sessionStorage.setItem("bbScore", 0);

    printSessionStorage();

    window.location.href = "cellBlock.html";
}

//Updates database with accurate data for a new inventory
async function createInventoryInDB(){
    //Creates a record in the inventory table
    try {
        let insertInvQuery = `INSERT INTO inventory(canteenGang)
        VALUES(0)`;
        dbConfig.set('query', insertInvQuery);
        
        let createInvResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let createInvResult = await createInvResponse.json();
        if(!createInvResult.success){
            console.error("Failed to create inventory.", createInvResult);
        }

        console.log("Inventory created.");

        //Attempt to get the auto created inventoryId
        let selectInvQuery = `SELECT inventoryId FROM inventory
        WHERE inventoryId = ${gameId}`;
        dbConfig.set('query', selectInvQuery);

        let invIdFetchResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let invIdFetchResult = await invIdFetchResponse.json();

        if (invIdFetchResult.success && invIdFetchResult.data.length > 0) {
            sessionStorage.setItem("inventoryId", invIdFetchResult.data[0].inventoryId);
            inventoryId = sessionStorage.getItem("inventoryId");
            console.log("Latest inventoryId successfully retrieved.", inventoryId);
        }
        else{
            console.error("Failed to retrieve inventoryId", inventoryIdFetchResult);
        }

    } catch(error){
        console.log("Error creating inventory:", error);
    }

    //Sets the inventoryId value in the game table so it matches the gameId
    try {
        let updateGameQuery = `UPDATE game
        SET inventoryId = ${inventoryId}
        WHERE gameId = ${gameId}`;
        dbConfig.set('query', updateGameQuery);

        let updateGameResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let updateGameResult = await updateGameResponse.json();
        console.log(updateGameResult.data);
        if (updateGameResult.success){
            console.log("inventoryId set in game table.",updateGameResult);
        }
        else{
            console.error("Failed to set inventoryId", updateGameResult);
        }
    } catch(error){
        console.error("Error updating inventoryId in game.",error);
    }
}

//Loads a game based off current playerId, chooses the most recent game, then ensures inventory is accurate
async function loadGame(){
    try {
        let loadQuery = `SELECT gameId, inventoryId, duration, savePoint, noOfDeaths, bbHighscore
        FROM game
        WHERE playerId = ${playerId}
        ORDER BY startedAt DESC LIMIT 1`;
        dbConfig.set('query', loadQuery);
    
        let loadGameResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let loadGameResult = await loadGameResponse.json();
        console.log(loadGameResult.success);
        if (loadGameResult.success && loadGameResult.data.length > 0){
            let gameData = loadGameResult.data[0];
            console.log("Game loaded", loadGameResult);
            gameId = gameData.gameId;
            inventoryId = gameData.inventoryId;
            currentRoom = gameData.savePoint;
            deaths = gameData.noOfDeaths;
            bbScore = gameData.bbHighscore;
            if (currentRoom === null)
                currentRoom = "cellBlock";

            sessionStorage.setItem("gameId", gameId);
            sessionStorage.setItem("inventoryId", inventoryId);
            sessionStorage.setItem("savePoint", currentRoom);
            sessionStorage.setItem("deaths", deaths);
            sessionStorage.setItem("bbScore", bbScore);
            
            // Timer
            sessionStorage.setItem("timerRunning", "true");
            console.log(gameData.duration)
            let totalSeconds;
            try{
                let hours = Number(gameData.duration.split(":")[0]);
            let minutes = Number(gameData.duration.split(":")[1]);
            let seconds = Number(gameData.duration.split(":")[2]);
            totalSeconds = seconds + 60 * minutes + 3600 * hours;
            }
            catch{
                totalSeconds = 0;
            }  
            sessionStorage.setItem("currentTime", totalSeconds);
        }
        else{
            console.error("Failed to load game", loadGameResult);
        }
    } catch (error){
        console.error("Error loading game.", error);
    }

    createEmptyInv();
    await loadAccessibility();
    await getInventory();
    printSessionStorage();

    window.location.href = `${currentRoom}.html`;
}

async function saveAccessibilitySettings() { 
    try {
        // Assume these settings are stored in variables
        let textSize = sessionStorage.getItem("textSize");
        let boldText = sessionStorage.getItem("bold");
        let darkMode = sessionStorage.getItem("siteColour");

        let insertAccessibilityQuery = `
            UPDATE accessibility
            SET textSize = ${textSize},
            boldText = ${boldText},
            darkMode = ${darkMode}
            WHERE accessibilityId = ${playerId}`
        dbConfig.set('query', insertAccessibilityQuery);

        let saveSettingsResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });

        let saveSettingsResult = await saveSettingsResponse.json();
        if (!saveSettingsResult.success) {
            console.error("Failed to save accessibility settings.", saveSettingsResult);
            return;
        }
        console.log("Accessibility settings saved.");
    } catch (error) {
        console.error("Error saving accessibility settings:", error);
    }
}

async function loadAccessibility() {
    // Updates all accessibility features session storage
    try { 
        let accessabilityQuery = `SELECT textSize, boldText, darkMode
        FROM accessibility, player
        WHERE playerId = ${playerId}
        AND accessibility.accessibilityId = player.accessibilityId`;
        dbConfig.set('query', accessabilityQuery);

        let accessabilityResponse = await fetch(dbConnectorUrl,{
            method:"POST",
            body:dbConfig
        })

        let accessabilityResult = await accessabilityResponse.json();
        if (accessabilityResult.success && accessabilityResult.data.length > 0){
            let accessabilityData = accessabilityResult.data[0];
            sessionStorage.setItem("textSize", accessabilityData.textSize);
            sessionStorage.setItem("theme", accessabilityData.darkMode);
            sessionStorage.setItem("bold", accessabilityData.boldText);
        }
        else{
            console.log("Error loading accessibility in game", accessabilityResult);
        }
    }
    catch (error){
        console.error("Error loading accessibility in game.",error);
    }
}

//This will be used to update the webpage inventory from the database, not needed for when a new game is created since utils.js sets everything by default
async function getInventory() {
    try {
        console.log(gameId);
        let selectInvQuery = `SELECT inventoryId, canteenGang, courtyardGang, gangWeapons, rockSpud, keyCard, disguiseKey, carKey, pbCanteenTray, pbArmouryKey, painkillers
        FROM inventory
        WHERE inventoryId = ${gameId}`;
        dbConfig.set('query', selectInvQuery);
    
        let invFetchResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        });
    
        let invFetchResult = await invFetchResponse.json();
        console.log(invFetchResult.data);

        if (invFetchResult.success && invFetchResult.data.length > 0) {
            let inventoryData = invFetchResult.data[0];
            inventoryId = inventoryData.inventoryId;
            sessionStorage.setItem('inventoryId', inventoryId);
            console.log("Correct inventoryId retrieved:", inventoryId);

            inventory[0].collected = inventoryData.canteenGang;
            inventory[1].collected = inventoryData.courtyardGang;
            inventory[2].collected = inventoryData.gangWeapons;
            inventory[3].collected = inventoryData.rockSpud;
            inventory[4].collected = inventoryData.keyCard;
            inventory[5].collected = inventoryData.disguiseKey;
            inventory[6].collected = inventoryData.carKey;
            inventory[7].collected = inventoryData.pbCanteenTray;
            inventory[8].collected = inventoryData.pbArmouryKey;
            inventory[9].collected = inventoryData.painkillers;

            sessionStorage.setItem('inventory', JSON.stringify(inventory));
        } else {
            console.error("Failed to retrieve inventoryId.",invFetchResult);
        }
    } catch(error){
        console.error("Error getting inventory:", error);
    }
    
}

// Should save game to archive game and then delete game from main table the you should be brought to the stats page
async function finishingScript(wayFinished){
    gameId = sessionStorage.getItem("gameId");
    playerId = sessionStorage.getItem("playerId");
    deaths = sessionStorage.getItem("deaths") || 0;
    basketballScore = sessionStorage.getItem("bbScore");

    let duration = secondsToDate(sessionStorage.getItem("currentTime"));
    let wayCompleted = wayFinished;

    // Loops through inventory and counts up items collected
    let itemsCollected = 0;
    for (let item of inventory){
        if (item.collected > 0)
            itemsCollected ++;
    }
    
    // Save game to archive
    try{
        let saveArchiveGameQuery = `INSERT INTO archiveGame (playerId, duration, wayCompleted, noOfDeaths, itemsCollected, bbHighscore)
        VALUES (${playerId}, '${duration}',"${wayCompleted}",${deaths},${itemsCollected},${basketballScore})`;
        dbConfig.set('query', saveArchiveGameQuery);

        let saveArchiveGameRespone = await fetch (dbConnectorUrl, {
            method:"POST",
            body: dbConfig
        })

        let saveArchiveGameResult = await saveArchiveGameRespone.json();
        if (saveArchiveGameResult.success){
            console.log("Game saved to archive game");
        }
        else{
            console.log("Error saving game", saveArchiveGameResult);
            return;
        }
    }
    catch (error){
        console.log("Error saving to archive game");
        return;
    }

    // Deletes game from main game table
    try{
        let deleteGameQuery = `DELETE FROM game WHERE gameId = ${gameId}`
        dbConfig.set('query', deleteGameQuery);

        let deleteGameResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        })

        let deleteGameResult = await deleteGameResponse.json()
        if (deleteGameResult.success){
            console.log(`Game deleted successfully, GAMEID = ${gameId}`)
        }
        else{
            console.log(`Error saving game`, deleteGameResult);
            return;
        }
    }
    catch(error){
        console.log(`Error saving game`, error);
        return;
    }

    // Deletes inventory
    try{
        let deleteInventoryQuery = `DELETE FROM inventory WHERE inventoryId = ${gameId}` // Currently gameId and inventoryId are the same
        dbConfig.set('query', deleteInventoryQuery);

        let deleteInventoryResponse = await fetch(dbConnectorUrl, {
            method: "POST",
            body: dbConfig
        })

        let deleteInventoryResult = await deleteInventoryResponse.json()
        if (deleteInventoryResult.success){
            console.log(`Inventory deleted successfully, GAMEID = ${gameId}`)
        }
        else{
            console.log(`Error deleting inventory`, deleteInventoryResult);
            return;
        }
    }
    catch(error){
        console.log(`Error deleting inventory`, error);
        return;
    }
    window.location.href = "stats.html?game=true";
}

// Timer Across Webpages
