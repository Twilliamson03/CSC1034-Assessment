const textBox = document.getElementById("p-text");
const btnGrid = document.getElementsByClassName("btn-grid")[0];
const safeKeypad = document.getElementById("safeKeypad");
const passwordInput = document.getElementById("password");
const imageDisplay = document.getElementById("imageDisplay");
const guards=[
{
    guardObj: document.getElementById("guard1"),
    speed: 2,
    position: 25,
    direction: 1 //right
},
{
    guardObj: document.getElementById("guard2"),
    speed: 1,
    position: 25,
    direction: 1
},
{
    guardObj: document.getElementById("guard3"),
    speed: 4,
    position: 25,
    direction: 1 //left
}
];
const player = document.getElementById("player");
const playerPositions = ["57.5%","27.5%", "0%"];
let currentGuard = 0;
let endNode = 30;

document.addEventListener("DOMContentLoaded", async function() {
    currentRoom = "wardenOffice";
    sessionStorage.setItem("currentRoom", currentRoom);
    typingTime = 5;
    inventory = JSON.parse(sessionStorage.getItem("inventory")); //needed
    setupKeypad();
    enterHallway();
})

function setupKeypad(){
    //Creates all the keys for the keypad
    let keys = document.querySelectorAll("#key-btns button");
    keys.forEach(button => {
        button.addEventListener("click", () =>{
            clickButton(button.id);
        })
    })
}

function enterHallway(){
    //checks to see if you've already gone through parts of the story here
    if (inventory[3].collected < 2){
        console.log("Before guard knocked out");
        currentNode = 1;
    }
    else if (inventory[4].collected < 2){
        console.log("Before door unlocked")
        currentNode = 5;
    }
    else {
        console.log("After door unlocked")
        currentNode = 8;
    }
    sessionStorage.setItem("currentNode", currentNode);
    updateNode();
}

function enterOffice(){
    document.body.style.backgroundImage = "url('../assessment/Images/wardenOffice.webp')";
}

function leaveOffice(){
    document.body.style.backgroundImage = "url('../assessment/Images/wardenHallway.webp')";
    if (inventory[6].collected == 1){
        if (inventory[5].collected == 2){
            console.log("minigame skipped");
            currentNode = 29;
            updateNode
        }else{
            console.log("minigame shown");
            startSneak();
            setInterval(moveGuards, 20);
            currentNode = 28;
            updateNode();
        }
    } else{
        window.location.href = 'cellBlock.html';
    }
}

function startSneak(){
    toggleHide("sneakGame");
    currentGuard = 0;
    player.style.top = "87.5%";
    
}

function moveGuards() {
    let gameWidth = document.getElementById("sneakGame").offsetWidth;
    guards.forEach(guard => {
        guard.position += guard.direction * guard.speed;
        if (guard.position >= gameWidth- 75 || guard.position <= 25) {
            guard.direction *= -1; 
            
        }
        guard.guardObj.style.left = guard.position + "px";
    })
}

function checkMove() {
    let guardToPass = guards[currentGuard];
    let gameWidth = document.getElementById("sneakGame").offsetWidth;
    if ((guardToPass.direction == 1 & guardToPass.position >= (gameWidth / 2 - 50)) || (guardToPass.direction == -1 & guardToPass.position <= (gameWidth / 2) + 50)){
        player.style.top = playerPositions[currentGuard];
        currentGuard++;
    } else{
        toggleHide('sneakGame');
        deaths++;
        currentNode = 31;
        updateNode();
        console.log("Caught");
    }
    if (currentGuard == 3){
        toggleHide('sneakGame');
        currentNode = 30;
        updateNode();
    }
    sessionStorage.setItem("deaths", deaths);
}

function noticeboardFound(){
    //Adds a hint to dialogue later because you found the noticeboard, then hides the noticeboard as you leave
    story[22].text = story[22].text.slice(0, -1);
    story[22].text+= " The noticeboard said something about getting a password reset, maybe there's still a clue of what it got set to.~";
    toggleHide("image-container");
}

function getDisguise(){
    //gives the user the disguise and changes other dialogue options to prevent user from trying to access the locker again
    inventory[5].collected = 2;
    sessionStorage.setItem("inventory", JSON.stringify(inventory));
    console.log("disguise collected");
    let investigateButtons = story[10].buttons;
    console.log(investigateButtons);
    investigateButtons[1].text = `Investigate the safe.`;
    investigateButtons[1].nextNode = 16;
    investigateButtons[1].action = `toggleHide('safeKeypad');`
    //fix
    let safeButtons = story[16].buttons;
    safeButtons[0].hidden = 1;

    let unlockedSafeButtons = story[17].buttons;
    unlockedSafeButtons[0].hidden = 1;
    unlockedSafeButtons[1].text = `Leave the office.`

    let lockedSafeButtons = story[18].buttons;
    lockedSafeButtons[0].hidden = 1;
}

function unlockComputer(){
    let buttonsToChange = [story[19].buttons[2], story[20].buttons[1], story[21].buttons[1], story[26].buttons[2]];
    for (let i = 0; i < 4; i++){
        buttonsToChange[i].nextNode = 23;
        buttonsToChange[i].action = "displayImage('wardenDesktop.png');";
    }
    displayImage('wardenDesktop.png');
    toggleHide('image-container');
}

function displayImage(fileName){
    //self explanatory
    if (fileName === "computerLogin.png"){
        passwordInput.style.display = 'block';
    }
    else{
        passwordInput.style.display = "none";
    }
    imageDisplay.src = "../assessment/Images/"+fileName;

    toggleHide("image-container");
}

function toggleHide(identifier){
    //hides different objects (as long as its an id and not a class)
    let objectToToggle = document.getElementById(identifier);

    if (objectToToggle.classList.contains("hidden")) {
        objectToToggle.classList.remove("hidden");
    } else {
        objectToToggle.classList.add("hidden");
    }
}

function clickButton(entry){
    if (entry === "delete"){
        console.log("Value deleted.")
        codeInput.innerHTML = codeInput.innerHTML.slice(0, -1);
    }
    else if (entry === "submit"){
        if (codeInput.innerHTML.length == 4){
            checkCode();
        }
    }
    //prevents you from entering more than 4 numbers
    else{
        if(codeInput.innerHTML.length < 4){
            console.log(entry,"pressed");
            codeInput.innerHTML+=entry;
        }
        else {
            console.log("Code input full");
        }
    }
}

function checkCode(){
    console.log("Checking entered safe code.");
    let enteredCode = codeInput.innerHTML;
    codeInput.innerHTML = "";
    if (enteredCode == "2007"){
        //gives user the item and sends them to dialogue which will lead to the escape
        inventory[6].collected = 1;
        sessionStorage.setItem("inventory", JSON.stringify(inventory));
        saveGame();
        currentNode = 17;
        updateNode();
    }
    else{
        currentNode = 18;
        updateNode();
    }
}

function checkPassword(){
    console.log("Checking entered computer password.");
    let enteredPassword = passwordInput.value;
    if (enteredPassword === "February2025" || enteredPassword === "February2025"){
        unlockComputer();
        currentNode = 23;
        updateNode();
    } else {
        currentNode = 27;
        updateNode();
    }
}

async function updateNode(){
    inventoryIcons(); //henry's code

    //displays buttons
    const nodeInfo = story.find(node => node.id == currentNode);
    while (btnGrid.firstElementChild){
        btnGrid.removeChild(btnGrid.firstElementChild);
    }
    
    //will only display certain dialogue if you have an item. if not, will go to next node (which is always a hint about where to get the item)
    if (nodeInfo.required){ 
        let requiredItem = nodeInfo.required;
        if (inventory[requiredItem].collected == 0){
            console.log("Necessary item not here");
            moveToNode(currentNode+1);
            return;
        }
    }
    await printTextBox(nodeInfo.text);

    //allows to hide options if they shouldn't be done after certain events
    nodeInfo.buttons.forEach(option =>{
        if (option.hidden){
            console.log("The option",option.text," was not shown");
        }
        else{
            const button = document.createElement("button");
            button.innerText = option.text;
            button.classList.add("btn");
            button.addEventListener("click", () => selectOption(option));
            btnGrid.appendChild(button);
        }
        
    })
    if (currentNode == endNode){ //Stops the recursion, haven't actually set this to be true anywhere
        return;
    }
}

function selectOption(option){
    if (option.action){ //allows for button presses to easily trigger their own specific code
        const F = new Function(option.action);
        F();
    }
    if (option.useItem){ //self explanatory
        console.log("removing item",inventory[option.useItem].itemName);
        inventory[option.useItem].collected = 2; //set to 2 in order to keep track of if guard knocked out/door unlocked
        sessionStorage.setItem("inventory", JSON.stringify(inventory));
        saveGame();
    }
    if (option.nextNode){
        moveToNode(option.nextNode);
    }
}


function moveToNode(nextNode){
    //will end up recursively calling this through updateNode()
    currentNode = nextNode;
    updateNode();
}

function printTextBox(text){ //Jamie's code
    return new Promise((resolve, reject) => {
        textBox.innerHTML = "";
        let index = 0;
        let txtBox = "";
        let italic = false;
        // Function that prints character one at a time and then calls itself after a certain time
        function printCharacter(){
            if (index < text.length){
                let character = text.charAt(index);
                switch (character){
                    // Adds in line break
                    case "*":
                        txtBox += "<br>";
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

let story = [{
    id: 0
},
{
    id: 1,
    text: `~You approach the warden’s office, but a guard stands outside, staring you down. Even if he wasn’t there, there’s a card reader on the right of the door, so you’ll probably need to acquire a keycard to open the door.~*`,
    buttons: [{
        text: "Continue",
        nextNode: 2
    }]
    
},
{
    required: 3,
    id: 2,
    text: `~You could use the rock-solid spud from the canteen to knock the guard out, but there’s no going back if you do. You’ll have to be quick to get the warden’s keys and escape.~`,
    buttons: [{
        text: `Throw the rock-solid spud at the guard.`,
        nextNode: 4,
        useItem: 3
    },
    {
        text: `Return to the cellblock for now.`,
        action: "window.location.href = 'cellBlock.html';"
    }
    ]
},
{
    id: 3,
    text: `~You wonder if there’s someone in the prison who could hook you up with an object you could throw at the guard to knock him out~`,
    buttons: [{
        text: `Return to the rest of the prison and find something to get rid of the guard with.`,
        action: "window.location.href = 'cellBlock.html';"
    }]
},
{
    id: 4,
    text: `~You pretend to leave towards the cellblock and then suddenly whip around and throw the spud with immense power directly at the guard’s head. He slumps to the ground.~`,
    buttons: [{
        text: `Approach the door`,
        nextNode: 5
    }]
},
{
    required: 4,
    id: 5,
    text: `~You try the handle of the door, but it’s locked. There’s a card reader to the right of the door. You could come back later but the guard is still on the ground.~`,
    buttons: [{
        text: `Use the keycard to unlock the door`,
        nextNode: 7,
        useItem: 4
    },
    {
        text: `Leave for now and come back later.`,
        action: "window.location.href = 'cellBlock.html';"
    }]
},
{
    id: 6,
    text: `~You wonder if another inmate could've stolen a keycard. Maybe someone who's been in a fight with the guards recently?~`,
    buttons: [{
        text: `Return to the rest of the prison and find someone who might have a keycard`,
        action: "window.location.href = 'cellBlock.html';"
    }]
},
{
    id: 7,
    text: `~You swipe the keycard along the reader, and you hear a beep. When you try the handle again, the door swings open..~`,
    buttons: [{
        text: `Continue into the room.`,
        nextNode: 9,
        action: "enterOffice();"
    },
    {
        text: `Leave and come back later.`,
        action: "window.location.href = 'cellBlock.html';"
    }]
},
{
    id: 8,
    text: `~You arrive at the unlocked door to the warden's office, where you knocked out the guard.`,
    buttons: [{
        text: `Enter the room.`,
        nextNode: 10,
        action: "enterOffice();"
    }]
},
{
    id: 9,
    text: `~You drag the guard's body into the room with you. Now you just have to find the keys.~`,
    buttons: [{
        text: `Look for the keys.`,
        nextNode: 10
    }]
    
},
{
    id: 10,
    text: `~You stand in the centre of the room, wondering what to investigate for clues.~`,
    buttons: [{
        text: `Investigate the noticeboard on the wall.`,
        nextNode: 11,
        action: "displayImage('noticeboardEdited.png')"
    },
    {
        text: `Investigate the corner with a safe and a locker.`,
        nextNode: 12
    },
    {
        text: `Investigate the warden's desk.`,
        nextNode: 19
    },
    {
        text: `Leave the warden's office and return to the cellblock.`,
        action: "leaveOffice();"
    }]
},
{
    id: 11,
    text: `~You approach the noticeboard, which has a few family photos as well as a To-Do list. There's not much info by itself, but you wonder if it could be useful elsewhere in the room.~`,
    buttons: [{
        text: `Investigate something else.`,
        nextNode: 10,
        action: "noticeboardFound();"
    }]
},
{
    id: 12,
    text: `~As you approach the corner, you see a locked safe and a locker. Peeking through the holes of the locker you can see that a spare uniform sits inside. This would be perfect for getting out inconspicously.~`, //locker + safe
    buttons: [{
        text: `Try to open the locker.`,
        nextNode: 13
    },
    {
        text: `Ignore the locker for now and inspect the safe.`,
        nextNode: 16,
        action: "toggleHide('safeKeypad');"
    },
    {
        text: `Go investigate something else.`,
        nextNode: 10
    }]
},
{
    required: 5,
    id: 13,
    text: `~You try and open the locker but it won't budge. But you might be able to lockpick the lock with the paperclip you found in the showers.~`,
    buttons: [{
        text: `Attempt to unlock the door.`,
        nextNode: 15,
        action: "getDisguise();"
    }]
},
{
    id: 14,
    text: `~You try and open the locker but it won't budge. It seems to be locked. Maybe you could pick the lock with something else in the prison.~`,
    buttons: [{
        text: `Inspect the safe.`,
        nextNode: 16,
        action: "toggleHide('safeKeypad');"
    },
    {
        text: `Go investigate something else.`,
        nextNode: 10
    }]
},
{
    id: 15,
    text: `~You succeeded! You open the door and take the uniform out. You can put it on when you’re leaving and walk straight to the warden’s car without anyone noticing.~`,
    buttons: [{
        text: `Inspect the safe.`,
        nextNode: 16,
        action: "toggleHide('safeKeypad');"
    },
    {
        text: `Go investigate something else.`,
        nextNode: 10
    }]
},
{
    id: 16,
    text: `~The safe requires a 4-digit code. Maybe the keys are in here? What might the warden have used to decide upon the code?~`,
    buttons: [
    {
        text: `Try to open the locker instead.`,
        nextNode: 13,
        hidden: 0,
        action: "toggleHide('safeKeypad');"
    },
    {
        text: `Go investigate something else.`,
        nextNode: 10,
        action: "toggleHide('safeKeypad');"
    }]
},
{
    id: 17,
    text: `~The safe beeps and clicks open, and you see a set of keys sitting inside. You grab them and close the safe, knowing that you're one step closer to freedom.~`,
    buttons: [{
        text: `Try to open the locker to get the uniform.`,
        nextNode: 13,
        hidden: 0,
        action: "toggleHide('safeKeypad');"
    },
    {
        text: `Take your chances and leave without the uniform.`,
        action: "toggleHide('safeKeypad'); leaveOffice();"
    }]
},
{
    id: 18,
    text: `~The safe beeps but remains locked, you must've entered the wrong code. Maybe there could be clues around the room to figure out the code.~`,
    buttons: [{
        text: `Try to open the locker to get the uniform.`,
        nextNode: 13,
        hidden: 0,
        action: "toggleHide('safeKeypad');"
    },
    {
        text: `Go investigate something else.`,
        nextNode: 10,
        action: "toggleHide('safeKeypad');"
    }]
},
{
    id: 19,
    text: `~You approach the warden’s desk and sit down. It’s a messy desk with lots of potential clues, with a closed laptop sitting in the centre.~`,
    buttons: [{
        text: `Check out the items on the desk.`,
        nextNode: 20,
        action: "displayImage('wardenDesk.png');"
    },
    {
        text: `Open the drawers.`,
        nextNode: 21
    },
    {
        text: `Open the laptop.`,
        nextNode: 22,
        action: "displayImage('computerLogin.png');"
    },
    {
        text: `Investigate something else.`,
        nextNode: 10
    }]
},
{
    id: 20,
    text: `~Lots of paperwork sits atop the desk, along with typical office equipment. But no car keys immediately in sight. Maybe there's some other info here that could be useful though.~`,
    buttons: [{
        text: `Open the drawers.`,
        nextNode: 21,
        action: "toggleHide('image-container');"
    },
    {
        text: `Open the laptop.`,
        nextNode: 22,
        action: "displayImage('computerLogin.png'); toggleHide('image-container');"
    },
    {
        text: `Investigate something else.`,
        nextNode: 10,
        action: "toggleHide('image-container');"
    }]
},
{
    id: 21,
    text: `~The drawers are devoid of anything useful to you, as they just contain personal items of the warden. He seems to be quite the family man.~`,
    buttons: [{
        text: `Check out the items on the desk.`,
        nextNode: 20,
        action: "displayImage('wardenDesk.png');"
    },
    {
        text: `Open the laptop.`,
        nextNode: 22,
        action: "displayImage('computerLogin.png');"
    },
    {
        text: `Investigate something else.`,
        nextNode: 10
    }]
},
{
    id: 22,
    text: `~You open the laptop, but you’ll need a password in order to log in to the warden’s account if you want to use it.~`,
    buttons: [{
        text: `Submit the password and try and log in.`,
        action: "checkPassword(); passwordInput.value = '';"
    },
    {
        text: `Check out the items on the desk.`,
        nextNode: 20,
        action: "displayImage('wardenDesk.png'); toggleHide('image-container');"
    },
    {
        text: `Open the drawers.`,
        nextNode: 21,
        action: "toggleHide('image-container');"
    },
    {
        text: `Investigate something else.`,
        nextNode: 10,
        action: "toggleHide('image-container');"
    }]
},
{
    id: 23,
    text: `~There are several applications already open on the PC, some might contain useful clues.~`,
    buttons: [{
        text: `Open the email client.`,
        nextNode: 24,
    },
    {
        text: `Open the web browser.`,
        nextNode: 25,
    },
    {
        text: `Close the laptop and look at something else.`,
        nextNode: 26,
        action: "toggleHide('image-container');"
    }]
},
{
    id: 24,
    text: `~You see an inbox with 3 recent emails.~`,
    buttons: [{
        text: `Look at the email titled 'Larne Correctional Facility Meeting'`,
        action: "displayImage('meetingEmail.png'); toggleHide('image-container');" 
    },
    {
        text: `Look at the email titled 'Pub booking'`,
        action: "displayImage('pubEmail.png'); toggleHide('image-container');"
    },
    {
        text: `Look at the email titled 'Win £1000000 today!'`,
        action: "displayImage('scamEmail.png'); toggleHide('image-container');"
    },
    {
        text: `Close the email client.`,
        nextNode: 23,
        action: "displayImage('wardenDesktop.png'); toggleHide('image-container');"
    }]
},
{
    id: 25,
    text: `~There are a few webpages open. Lots of HTML pages and a video from a university lecturer about a zombie text adventure game. Seems like the warden is interested in web dev. None of this seems like useful information to you though.~`,
    buttons: [{
        text: `Close the browser and open the email client.`,
        nextNode: 24
    },
    {
        text: `Close the laptop and look at something else.`,
        nextNode: 26,
        action: "toggleHide('image-container');"
    }]
},
{
    id: 26,
    text: `~You close the laptop and wonder what else on the desk could be of use to you, if anything.~`,
    buttons: [{
        text: `Check out the items on the desk.`,
        nextNode: 20,
        action: "displayImage('wardenDesk.png');"
    },
    {
        text: `Open the drawers.`,
        nextNode: 21
    },
    {
        text: `Open the laptop again to double-check.`,
        nextNode: 22,
        action: "displayImage('computerLogin.png');"
    },
    {
        text: `Investigate something else.`,
        nextNode: 10
    }]
},
{
    id: 27,
    text: `~The password you entered was incorrect. Try again or investigate something else.~`,
    buttons: [{
        text: `Try and log in with the entered password.`,
        action: "checkPassword(); passwordInput.value = '';"
    },
    {
        text: `Check out the items on the desk.`,
        nextNode: 20,
        action: "displayImage('wardenDesk.png'); toggleHide('image-container');"
    },
    {
        text: `Open the drawers.`,
        nextNode: 21,
        action: "toggleHide('image-container');"
    },
    {
        text: `Investigate something else.`,
        nextNode: 10,
        action: "toggleHide('image-container');"
    }]
},
{
    id: 28,
    text: `~You leave the office and head down the corridor towards the exit of the prison. But there are guards all around the place, you'll have to sneak by them to get out.~`,
    buttons: [{
        text: `~Move forwards.~`,
        action: "checkMove();"
    }]
},
{
    id: 29,
    text: `~You leave the office and head down the corridor towards the exit of the prison. You walk past the guards, trying not to draw attention to yourself, before you reach the door which will set you free.~`,
    buttons: [{
        text: `Continue onto freedom.`,
        nextNode: 30
    }]

},
{
    id: 30,
    text: `~You go through the door, stepping out into the cold air. You locate the warden's car using the beep of it unlocking, ready to escape without any of the guards knowing a thing.~`,
    buttons: [{
        text: `Drive away and escape from Larne`,
        action: "finishingScript('Sneak');"
    }]
},
{
    id: 31,
    text: `~You were caught by the guards. Restart the escape sequence?~`,
    buttons: [{
        text: `Continue from the start of the escape sequence.`,
        nextNode: 28,
        action: "startSneak();"
    }]
}
];