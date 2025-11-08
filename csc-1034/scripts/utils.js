//This should point to YOUR copy of the dbCnnector.php file.
const dbConnectorUrl = "https://jwatson35.webhosting1.eeecs.qub.ac.uk/dbConnector.php";

let dbConfig = new URLSearchParams({
    hostname: 'localhost',
    username: 'jwatson35',
    password: 'Tzv8HdfVC9cZt66Q',
    database: 'CSC1034_CW_2',
    query:""
});
const globalTimer = document.getElementById("timer");

let playerId;
let playerName;
let gameId;
let inventory = [];
let inventoryId;
let totalTime;
let deaths;
let bbScore;
let timerRunning = sessionStorage.getItem("timerRunning");
let currentTime = Number(sessionStorage.getItem("currentTime"));

function printSessionStorage() {
    console.log("Session Storage Items:");
    for (let i = 0; i < sessionStorage.length; i++) {
        let key = sessionStorage.key(i);
        let value = sessionStorage.getItem(key);
        console.log(`${key}: ${value}`);
    }
}

function inventoryIcons(){
    inventory = JSON.parse(sessionStorage.getItem("inventory"));
    
    const invIconData = {
        canteenGang: { collectedAlert: "Gang item was found in canteen, may help escape", notCollectedAlert: "Can be found in canteen" },
        courtyardGang: { collectedAlert: "Gang item was found in courtyard, may help escape", notCollectedAlert: "Can be found in courtyard" },
        gangWeapons: { collectedAlert: "Weapons were found in showers, may help escape", notCollectedAlert: "Can be found in showers" },
        rockSpud: { collectedAlert: "Rock solid spud was found in canteen, may help escape", notCollectedAlert: "Can be found in canteen" },
        keyCard: { collectedAlert: "Keycard was found in courtyard, may help escape", notCollectedAlert: "Can be found in courtyard" },
        disguiseKey: { collectedAlert: "Paper Clip was found in showers, may help escape", notCollectedAlert: "Can be found in showers" },
        painKillers: { collectedAlert: "Pain Killers were found in infirmary, may help escape", notCollectedAlert: "Can be found in infirmary" },
        pbCanteenTray: { collectedAlert: "Was found in the canteen, when trying to escape", notCollectedAlert: "Can be found in the canteen, when trying to escape" },
        pbArmouryKey: {collectedAlert: "Was given to you, when trying to escape", notCollectedAlert: "You never know what someone will give you if you are kind enough"},
        carKey: {collectedAlert: "was found in the wardens office, pretty sure they will help escape", notCollectedAlert: "Can be found in the wardens personal items"}
    };
    

    for(let item of inventory){
        let button = document.getElementById(item.itemName);
        if (!button) continue; // Skip if button not found
        let img = button.querySelector("img");
        if (!img) {
            img = document.createElement("img"); // Create if not exists
            img.style.width = "50px";
            img.style.height = "50px";
            // button.appendChild(img);
        }
            if(item.collected>0){
                img.src = `Images/invIcons/${item.itemName}.png`;
                img.alt = `${item.itemName}`;
                button.onclick =  () =>{
                    alert(invIconData[item.itemName].collectedAlert);
                };
                // button.appendChild(img);
            }else{
                img.src = "Images/invIcon.png";
                img.alt = "item";
                button.onclick =  () =>{
                    alert(invIconData[item.itemName].notCollectedAlert);
                };
                // button.appendChild(img);
            };
            button.appendChild(img);
            
}
}

// Menu for webpage
const darkOverlay = document.getElementById("dark-overlay");
const toggleMenu = document.getElementById("menuToggle");
const menuQuit = document.getElementById("quitMenu");
const menu = document.getElementById("menu");
const saveAndQuit = document.getElementById("saveAndQuitButton");
const gameBody = document.getElementsByClassName('gameBody')[0]; // Target the gameBody container
const footer = document.getElementsByClassName('footer')[0]; // Target the footer element

// Need to put this in another file

document.querySelectorAll('input[name="text-size"]').forEach(radio =>{
    radio.addEventListener('change', (event) =>{
        updateTextSize(event.target.value);
        sessionStorage.setItem("textSize",event.target.value);
    })
})

document.querySelectorAll('input[name="siteColour"]').forEach(radio =>
    radio.addEventListener('change', (event) =>{
        updateColour(event.target.value);
        sessionStorage.setItem("siteColour", event.target.value);
    })
)

document.querySelectorAll('input[name="boldText"]').forEach(radio =>{
    radio.addEventListener('change', (event) =>{
        updateBold(event.target.value);
        sessionStorage.setItem("bold", event.target.value);
    })
})

toggleMenu.addEventListener(("click"), ()=>{
    document.querySelector(`input[name="text-size"][value="${sessionStorage.getItem("textSize") || "0"}"]`).checked = true;
    document.querySelector(`input[name="siteColour"][value="${sessionStorage.getItem("theme") || "0"}"]`).checked = true;
    document.querySelector(`input[name="boldText"][value="${sessionStorage.getItem("bold") || "0"}"]`).checked = true;
    darkOverlay.classList.add("active");
    menu.classList.add("active");
})

menuQuit.addEventListener(("click"), () =>{
    saveAccessibilitySettings();
    darkOverlay.classList.remove("active");
    menu.classList.remove("active");
})

// Gonna need some sort of validation to make sure that game can only be saved at certain points
saveAndQuit.addEventListener(("click"), async function () {
    clearInterval(gameTimer)
    saveAccessibilitySettings();
    await saveGame();
    window.location.href = "welcome.html"; //Bens welcome page
})


const textElement = document.getElementById("p-text");
function updateTextSize(size){
    switch (size){
        case "0":
            textElement.style.fontSize = "16px";
            break;

        case "1":
            textElement.style.fontSize = "20px";
            break;

        case "2":
            textElement.style.fontSize = "24px";
            break;
    }
}

// Implemented by Thomas
// 0 - Light, 1 - Dark
function updateColour(colour){
    switch (colour){
        case "0":
            gameBody.classList.remove('dark-mode'); // Toggle dark mode on gameBody
            footer.classList.remove('dark-mode'); // Toggle dark mode on footer
            sessionStorage.setItem('theme', '0');
            break;
        case "1":
            gameBody.classList.add('dark-mode'); // Toggle dark mode on gameBody
            footer.classList.add('dark-mode'); // Toggle dark mode on footer
            sessionStorage.setItem('theme', '1');
            break;
    }
}

function updateBold(num){
    switch (num){
        case "1":
            gameBody.classList.add("bold");
            break;
        case "0":
            gameBody.classList.remove("bold");
            break;
    }
}

window.onload = () =>{
    updateTextSize(sessionStorage.getItem("textSize"));
    updateColour(sessionStorage.getItem("theme"));
    updateBold(sessionStorage.getItem("bold"));
    if (sessionStorage.getItem("timerRunning") === "true"){
        startGameTimer();
    }
}

// Timer across webpages
function startGameTimer() {
    currentTime = Number(sessionStorage.getItem("currentTime"));
    gameTimer = setInterval(() =>{
        currentTime++;
        sessionStorage.setItem("currentTime", currentTime);
        updateGameTimer();
    }, 1000);
}

function secondsToDate(seconds){
    dateObj = new Date(Number(seconds) * 1000);
    hours = dateObj.getUTCHours();
    minutes = dateObj.getUTCMinutes();
    seconds = dateObj.getSeconds();
    timeString = hours.toString().padStart(2, '0') + ':' + 
        minutes.toString().padStart(2, '0') + ':' + 
        seconds.toString().padStart(2, '0');
    return timeString;
}

function updateGameTimer(){
    globalTimer.innerHTML = `Time passed: ${secondsToDate(currentTime)}`;
}  
