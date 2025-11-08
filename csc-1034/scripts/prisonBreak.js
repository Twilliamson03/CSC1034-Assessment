const textBox = document.getElementById("p-text");
const btnGrid = document.getElementsByClassName("btn-grid")[0];
const invIcons = document.getElementsByClassName("invIcons")[0];
const saveBtn = document.getElementById("save");
const keypad = document.getElementById("keypad");
const typingTime = 5;
const userName = sessionStorage.getItem("forename");
const canteenNodes = [3, 4, 5, 6, 7, 8, 10];
const cellNodes = [1, 2];
const armouryNodes = [13, 14, 15, 16];
const armouryHallway = [11,12,17];
const prisonGate = [18,19,20];
const PATTERN_LENGTH = 6; // 6 for final
let currentNode = 1;
let timeLimit = 30000;
let timer;

// Time left
let timeLeft;

// playerID, currentNode and inventory are declared in utils;
document.addEventListener("DOMContentLoaded", async function() {
    sessionStorage.setItem("currentRoom", "prisonBreak");
    sessionStorage.setItem("wentToArmoury", "false");
    inventory = JSON.parse(sessionStorage.getItem("inventory"));

    // Brings user back to node they were in
    
    for (let item of inventory){
        if (item.itemName == "pbCanteenTray" &&  parseInt(item.collected) > 0){
            currentNode = 7;
        }
        if (item.itemName == "pbArmouryKey" &&  parseInt(item.collected) > 0){
            currentNode = 12;
        }
    }

    console.log(`Current Node: ${currentNode}`)
    updateNode();
})
function playGoldScarSound() {
    const goldScarSound = document.getElementById("goldScarSound");
    if (goldScarSound) {
        goldScarSound.play();
    }
}




// saveBtn.addEventListener("click", () =>{
//     sessionStorage.setItem("inventory", JSON.stringify(inventory));
//     saveGame();
// })

// Will need to add something to stop node updating again while it is already running.
async function updateNode(){
    // Update Inventory
    sessionStorage.setItem("inventory", JSON.stringify(inventory))
    updateInventory();
    // Disabled save button
    // saveBtn.disabled = true;

    // Find node with the right node id
    const nodeInfo = story.find(node => node.id == currentNode);

    while (btnGrid.firstElementChild){
        btnGrid.removeChild(btnGrid.firstElementChild);
    }
    //adds canteen image
    if (canteenNodes.includes(currentNode)){
        document.body.classList.add("canteen-background");   
    }else{
        document.body.classList.remove("canteen-background");
    }

    if (cellNodes.includes(currentNode)){
        document.body.classList.add("cell-background");   
    }else{
        document.body.classList.remove("cell-background");
    }

    if (armouryNodes.includes(currentNode)){
        document.body.classList.add("armoury-background");   
    }else{
        document.body.classList.remove("armoury-background");
    }

    if (armouryHallway.includes(currentNode)){
        document.body.classList.add("armouryHallway-background");
    }else{
        document.body.classList.remove("armouryHallway-background");
    }

    if (prisonGate.includes(currentNode)){
        document.body.classList.add("prisonGate-background");   
    }else{
        document.body.classList.remove("prisonGate-background");
    }
    if (currentNode === 16) {
        // Play the Gold Scar sound
        playGoldScarSound();  // Trigger sound when the player gets the Gold Scar
    }

    
    await printTextBox(nodeInfo.text);

    // Reveals game when needed
    if (nodeInfo.startMiniGame){
        const wentToArmoury = sessionStorage.getItem("wentToArmoury");
        const hasGang1 = inventory.some(item =>{
            return item.itemName === "canteenGang" && parseInt(item.collected) > 0
        })
        const hasGang2 = inventory.some(item =>{
            return item.itemName === "courtyardGang" && parseInt(item.collected) > 0
        })
        timeLeft = timeLimit;
        timeLeft += wentToArmoury === "true" ? timeLimit * 0.3 : 0;
        timeLeft += hasGang1 ? timeLimit * 0.3 : 0;
        timeLeft += hasGang2 ? timeLimit * 0.3 : 0;
        updateTimerDisplay();
        keypad.classList.remove("invisible");
    }

    // Goes through and creates each button from the array with each node.
    nodeInfo.buttons.forEach(option =>{
        // Check if the required item is held in items
        if (showOption(option)){
            const button = document.createElement("button");
            button.innerText = option.text;
            button.classList.add("btn");
            button.addEventListener("click", () => selectOption(option))
            btnGrid.appendChild(button)
        }
    })
}

// Will add in each inventory icon 
function updateInventory(){
    inventoryIcons();
}

function showOption(option){
    if (option.requiredItem){
        for (let item of inventory){
            if (item.itemName == option.requiredItem &&  parseInt(item.collected) > 0){
                return true;
            }
        }
        return false;
    }
    return true;
}
// SPECIAL CHARACTERS * - Adds in a line break, ~ - Toggles italics on or off.
function printTextBox(text){
    return new Promise((resolve, reject) => {
        const textToPrint = typeof text === 'function' ? text() : text;
        textBox.innerHTML = "";
        let index = 0;
        let txtBox = "";
        let italic = false;
        // Function that prints character one at a time and then calls itself after a certain time
        function printCharacter(){
            if (index < textToPrint.length){
                let character = textToPrint.charAt(index);
                switch (character){
                    // Adds in line break
                    case "*":
                        if (italic)
                            txtBox = txtBox.substring(0,txtBox.length-4);
                        txtBox += "<br>";
                        if (italic)
                            txtBox+= "</i>";
                        break;
                    // Adds in <i></i> tags
                    case "~":
                        italic = !italic;
                        if (italic)
                            txtBox += "<i></i>";
                        else
                            txtBox += "</i>"
                        break;
                    default:
                        // If italic is true it will take off the ending tag. If italic is false it will just add the character
                        if (italic)
                            txtBox = txtBox.substring(0,txtBox.length-4);
                        // Add the charcter that is needed
                        txtBox += character;
                        // Finally puts the ending tag back on
                        if (italic)
                            txtBox+= "</i>";
                        break;
                }
                // Updates the inner html
                textBox.innerHTML = txtBox;
                index++;
            }
            else{
                resolve();
            }
            setTimeout(printCharacter, typingTime);
        }
        printCharacter();
        })
}

function selectOption(option){
    if (option.finish){
        finishingScript("Fight");
        return;
    }
    if (option.addItem){
        console.log("adding item")
        inventory.forEach(item =>{
            if (item.itemName === option.addItem){
                console.log(item.itemName)
                console.log("item added")
                item.collected++;
                saveGame();
            }   
        })
    }
    if (option.wentToArmoury){
        sessionStorage.setItem("wentToArmoury", "true");
    }
    if (option.backToCellBlock){
        // Takes out
        inventory[7].collected = "0";
        inventory[8].collected = "0";
        window.location.href = "cellBlock.html";
    }

    currentNode = option.nextNode;
    updateNode()
}

// Code for game
let startButton = document.getElementById("start");
let index = 0;
let sliceIndex = 1;
function pressButton(number){
    console.log(`You have pressed ${number}`);
    if (pattern.slice(0,sliceIndex)[index] !== number){
        inputDisplay.innerHTML = "Incorrect code!"
        startButton.disabled = false;
        disabledButtons()
    }  
    else if (index === PATTERN_LENGTH-1){
        clearInterval(timer);
        clearInterval(gameTimer);
        inputDisplay.innerHTML = "Correct Code"
        currentNode = 19;
        updateNode();
        disabledButtons();
    }
    else if (index === sliceIndex-1){
        inputDisplay.innerHTML += number;
        index = 0;
        sliceIndex++;
        disabledButtons();
        playPattern();
    }
  
    else{
        inputDisplay.innerHTML += number;
        index++;
    }
}

function disabledButtons(){
    gameButtons.forEach(button =>{
        button.disabled = true;
    })
}

function highlightButton(buttonNo) {
    console.log(`Highlight ${buttonNo}`)
    gameButtons[buttonNo].classList.add("hover")
    setTimeout(() => {
        gameButtons[buttonNo].classList.remove("hover");
    }, 500);
}

function playPattern() {
    startButton.disabled = true;
    currentSlice = pattern.slice(0,sliceIndex);
    currentSlice.forEach((num, index) => {
        setTimeout(() => {
            highlightButton(num);
        },index * 600);
    });
    setTimeout(() =>{
        inputDisplay.innerHTML = "<p></p>";
        gameButtons.forEach(button =>{
            button.disabled = false;
        })
    }, currentSlice.length * 600)
}

function generatePattern(num){
    let pattern = [];
    for (let i = 0; i < num; i++){
        pattern.push(Math.floor(Math.random() * 10 ));
    }
    return pattern;
}
function startTimer(){
    updateTimerDisplay();

    timer = setInterval(()=> {
        timeLeft -=1000;
        updateTimerDisplay();

        if(timeLeft <= 0) handleTimeOut();
    }, 1000);
}

function updateTimerDisplay() {
    document.getElementById("timerDisplay").textContent = `Time: ${Math.ceil(timeLeft/1000)}s`;
}

function handleTimeOut() {
    inputDisplay.innerHTML = "Time's up!";
    disabledButtons();
    startButton.disabled = false;
    clearInterval(timer);
    let deaths = Number(sessionStorage.getItem("deaths"));
    deaths++;
    sessionStorage.setItem("deaths", deaths);
    currentNode = 20;
    updateNode();
}

let pattern = generatePattern(PATTERN_LENGTH);
console.log(pattern);

const gameButtons = [];
const inputDisplay = document.getElementById("inputDisplay")
for (let i=0; i<=9; i++){
    const button = document.getElementById(i.toString())
    button.addEventListener("click", () =>{
        pressButton(i);
    })
    button.disabled = true;
    gameButtons.push(button);
}
startButton.addEventListener("click", ()=>{
    wrong = false;
    index = 0;
    sliceIndex = 1;
    inputDisplay.innerHTML = "<p></p>";
    if (!timer){
        startTimer();
    }
    playPattern();
})



const story = [{
    id: 1,
    text:`${userName} – “It’s time Andy.”*
    Andy – “Time for what??”*
    ${userName} – “You already know what… It’s riot time!”*
    Andy – “Mhmm, I like the sound of that, we’ve been stuck in here for too long!”*`,
    buttons: [{
        text:"Continue",
        nextNode: 2
    }]
},
{
    id: 2,
    text:`${userName} – “Here’s the plan, we’ll wait till dinner time, and we are in the canteen. Once everyone is sat down, you’ll ring the gong and that will signal the gang to start fighting.”*
    Andy – “Okay, I’ll spread the word.”*
    ${userName} – “Perfect, let’s get things cooking.”*`,
    buttons: [{
        text:"Head to the canteen.",
        nextNode: 3
    }]
},
{
    id:3,
    text:`~You  wait to hear the gong for dinner and frolic to the canteen. You walk into the canteen and sit down at your usual table.~`,
    buttons: [{
        text:`"I'm nervous Andy."`,
        nextNode: 4
    },{
        text:`"Let's get this show on the road Andy."`,
        nextNode: 5
    }]
},
{
    id:4,
    text:`${userName} - "I'm nervous Andy."*
    Andy – “Don’t be ${userName}, we have been planning this for many months. Now is the time.”`,
    buttons: [{
        text:"Continue",
        nextNode: 6
    }]

},
{
    id:5,
    text:`${userName} – “Let's get this show on the road Andy.”*
    Andy – “Wow now hold you horses ${userName}, we’ve got to think strategically.”*
    ${userName} – “Strategically?”*
    Andy – “We gotta strike at the right time.”*
    ${userName} – “And when is that?”*
    Andy – “Trust me bro, you’ll know.”`,
    buttons:[{
        text:"Continue",
        nextNode: 6
    }]
},
{
    id:6,
    text:`~Your table is called up for dinner and you and Andy stand up and get in line. Once Andy is near the gong, he starts furiously bashing it. Immediately the prisoners go bunting mental. Tables are flipped, potatoes are thrown and soon the place is teeming with guards trying to stop the outbreak.~**
    ${userName} - "ANDY!!!"
    Andy - "I'm here, come on, go for the door!"`,
    buttons: [{
        text:"Bring dinner tray",
        addItem: "pbCanteenTray",
        nextNode: 7  
    },
    {
        text:"Leave dinner tray",
        nextNode: 7
    }]
},
{
    id:7,
    text:`~You notice Bob is in a head lock from one of the guards~`,
    buttons: [{
        text:"Leave him behind",
        nextNode: 8
    },
    {
        text:"Use tray to hit guard",
        requiredItem: "pbCanteenTray",
        nextNode: 10
    }]
},
{
    id:8,
    text:`${userName} – “Go, go, go!”*
    Andy – “Follow me right through here.”`,
    buttons: [{
        text:"Continue",
        nextNode: 9
    }]
},
{
    id:9,
    text:`${userName} – “Where to now?”*
    Andy – “Let’s head towards the front gate.”`,
    buttons: [{
        text:"Continue",
        nextNode: 12
    }]
},
{
    id:10,
    text:`~You hit the guard over the head and Bob is free.~*
    Gang Member – “Thank you ${userName}”*
    ${userName} – “Go, go, go!”*
    Andy – “Follow me right through here.”`,
    buttons: [{
        text:"Continue",
        nextNode: 11
    }]
},
{
    id:11,
    text:`~You escape the canteen and make it into the main corridor. All the guards are dealing with the fights in the canteen.~**
    ${userName} – “Where to now?”*
    Bob – “Hold on, thank you for saving me. You deserve this.”**
    You are given a key card with the name ‘Ben Yee To Level 4 Clearance’**
    ${userName} – “Thanks bro, this should come in handy.”*
    Andy – “Let’s head towards the front gate.”`,
    buttons: [{
        text:"Continue",
        addItem: "pbArmouryKey",
        nextNode: 12
    }]
},
{
    id:12,
    text:`~When running to the front gate you come across the armoury which is locked with a card scanner.~`,
    buttons: [{
        text:"Use Level 4 Key Card",
        requiredItem: "pbArmouryKey",
        wentToArmoury : true,
        nextNode: 13
    },
    {
        text:"Continue to front gate",
        nextNode: 18
    }]
},
// SPLIT
{
    id:13,
    text:`~You use the key card, and the armoury door opens.~**
    ${userName} – “Unreal boys, this is the jackpot.”*
    Andy – “Alright everyone load up.”`,
    buttons:[{
        text:"Take the guns that are easily accessible",
        nextNode: 14
    },
    {
        text:"Search further",
        nextNode: 15
    }]
},
// OPTION 1
{
    id:14,
    text:`~You pick up an AR-15~*
    ${userName} – “Everyone ready?”
    Andy – “Let’s do this”`,
    buttons: [{
        text:"Continue",
        nextNode: 18
    }]
},
// OPTION 2
{
    id:15,
    text:`~You search further and find a chest.~`,
    buttons: [{
        text:"Open chest",
        nextNode: 16
    }]
},
{
    id:16,
    text:`${userName} – “No it can’t be!”*
    Andy – “What is it? Let me have a look?!**
    ~You and Andy peer into the chest~**
    BOTH – “A gold scar!!!”`,
    buttons: [{
        text:"Continue",
        nextNode: 17
    }]
},
{
    id:17,
    text: `${userName} - Okay boys, it's time to get out of here.`,
    buttons: [{
        text:"Continue",
        nextNode: 18
    }]
},
// Come back together to start main gate
{
    id: 18,
    text: function() {
        let message = `~You run through the corridors and find the keypad to the main gate.*
        The guards have now closed down on your tail and you and the gang are holding them off.*
        You start breaking the code but your gang can only hold the guards off for so long.**`;
        
        // Check for armor key using if statement
        
        if (sessionStorage.getItem("wentToArmoury") === "true") {
            message += "*~Because your gang is loaded up on weapons you've got more time to crack the code while they hold off the guards!~*";
        }
        
        message += `*
        The code will display one number at a time and you must repeat it back.*
        Complete the task before the guards overthrow your gang!**
        Click 'start' when ready~`;
        
        return message;
    },

    startMiniGame : "true",
},
{
    id:19,
    text:`~You successfully entered the code and have escpaped Larne~`,
    buttons:[{
        text:"Save and view stats",
        finish: true
    }]
},
{
    id:20,
    text: `~You did not complete the code in time and the guards killed you and your gang~`,
    buttons:[{
        text: "Return to cell block",
        backToCellBlock: true
    }]
}]