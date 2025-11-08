document.addEventListener("DOMContentLoaded", async function () {
    //playerId = 2;
    sessionStorage.setItem("playerId",playerId);
    const currentRoom = "canteen";
    sessionStorage.setItem("currentRoom", currentRoom);
    //await loadGame();  // Assuming this loads any saved game state

    //let inventory = JSON.parse(sessionStorage.getItem("inventory"));
    inventoryIcons()

    const textBox = document.getElementById("p-text");
    inventory = JSON.parse(sessionStorage.getItem('inventory'));

    // Buttons
    const tableButton = document.getElementById("table-btn");
    const staffButton = document.getElementById("staff-btn");
    const backButton = document.getElementById("back-btn");
    const tradeButton = document.getElementById("trade-btn");
    const nothingButton = document.getElementById("nothing-btn");
    const leaveButton = document.getElementById("leave-btn");
    const continueButton = document.getElementById("continue-btn");
    const acceptCardGameButton = document.getElementById("accept-cardgame-btn");
    const declineCardGameButton = document.getElementById("decline-cardgame-btn");
    const mainButton = document.getElementById("main-btn");
    const sideButton = document.getElementById("side-btn");
    const kitchenButton = document.getElementById("kitchen-btn");
    const dodgeButton = document.getElementById("dodge-btn");
    const headButton = document.getElementById("head-btn");

    console.log(inventory);
    console.log(JSON.parse(sessionStorage.getItem('inventory')));

    const userName = sessionStorage.getItem("forename");
    console.log("User Name:" + userName);

    const dialogues = {
        intro: [
            `${userName}, you have now entered the canteen. The smell of freshly boiled spuds lingers in the air.`,
            `You spot two notable figures: a gang leader at a table and a dinner lady eyeing you up. What do you do?`,
       ],
        table: [
            `Gang Leader: "Hey! Big boy. What do you think you're looking at?"`, // (continue button)
            `${userName}: "Eh, nothing. Just looking for a seat."`, // (continue button)
            `Gang Leader: "Well, come and sit yourself down here and let's hear what you're all about."`, // (continue button)
            `Gang Leader: "Sooooo, you're new here? Got anything to trade?"` // (trade button, nothing button)
        ],
        trade: [
            `Gang Leader: "WOOHOO! A protein bar, eh? That'll get you on my good side."`, // (continue button)
            `"Actually. Before I let you become one of us, do you think you're good enough to win one in a game of cards? "` // (continue button)
        ],
        nothing: [
            `Gang Leader: "Tough luck, newbie. No trade, no favours. You fancy my fist across your face?"`, //(continue button)
            `"You were fatally beat up by the Gang Members"` 
        
        ],
        cardGameWin: [
            `"Well, well, well... Looks like you got some luck, newbie! Here, consider yourself one of us now. You earned it!"`
        ],
        cardGameLose: [
            `"Hah! Get out of here bro!!"`
        ],
        staff: [
            `Bee Yen: "What do you want, a few fresh spuds?"`, // (continue button)
            `${userName}: "Yes, just looking for a few spuds and maybe a wee extra one from my favourite dinner lady."`, // (continue button)
            `Bee Yen: "Oh wow. Of course! Here you go, just don’t let the guards see!"` // (continue button)
        ],
        leave: [`You take your spud and have a quick glance about and then slide it into your back pocket. On the positive side,
            the guards seem distracted and ahead of you, you see 3 possible exits` // leave button

        ], 
        caughtByPolice: [`As soon as you step through the main door, alarms blare! The police catch you instantly.`],
        successfulEscape: [`You sneak through the side door, avoiding detection. However, a guard appears from the corner. Hit the dodge button quickly to escape!`],
        kitchenRoute: [`You rush into the kitchen, but something feels off...your favourite dinner lady has tunred her back on you...`]

    };

    let currentDialogue = [];
    let dialogueIndex = 0;

    async function printText(text) {
        console.log("Printing text:" , text); 
        return new Promise((resolve) => {
            textBox.innerHTML = "";
            let index = 0;

            function printCharacter() {
                if (index < text.length) {
                    textBox.innerHTML += text.charAt(index);
                    index++;
                    setTimeout(printCharacter, 10);
                } else {
                    resolve();
                }
            }

            printCharacter();
        });
    }

    async function startDialogue(scene) {
        currentDialogue = dialogues[scene];
        dialogueIndex = 0;
        await continueDialogue();
    }

    async function continueDialogue() {
        if (dialogueIndex < currentDialogue.length) {
            await printText(currentDialogue[dialogueIndex]);
            dialogueIndex++;

            // Show the buttons based on the current dialogue
           if (currentDialogue === dialogues.intro && dialogueIndex === 2) { 
           showButtons(tableButton, staffButton);
           } else if (currentDialogue === dialogues.table && dialogueIndex === 4) { 
           showButtons(tradeButton, nothingButton);
           } else if (currentDialogue === dialogues.trade && dialogueIndex === 2) {  
           showButtons(acceptCardGameButton, declineCardGameButton);
           } else if (currentDialogue === dialogues.nothing && dialogueIndex === 1) {  
           showButtons(continueButton);
           } else if (currentDialogue === dialogues.nothing && dialogueIndex === 2) {  
            showButtons(headButton); 
           } else if (currentDialogue === dialogues.cardGameWin && dialogueIndex === 1) { 
           showButtons(backButton);
           } else if (currentDialogue === dialogues.cardGameLose && dialogueIndex === 1) { 
           showButtons(backButton);
           } else if (currentDialogue === dialogues.staff && dialogueIndex === 3) { 
           showButtons(leaveButton);
           } else if (currentDialogue === dialogues.leave && dialogueIndex === 1) { 
           showButtons(mainButton, sideButton, kitchenButton);
           } else if (currentDialogue === dialogues.kitchenRoute && dialogueIndex === 1) { 
           showButtons(backButton);
           } else if (currentDialogue === dialogues.successfulEscape && dialogueIndex === 1) { 
          showButtons(backButton);
        
           } else if (currentDialogue === dialogues.caughtByPolice || currentDialogue === dialogues.successfulEscape) {  
            showButtons(backButton);  
           } else {  
          showButtons(continueButton); // Default fallback for ongoing dialogue
           
        }

            // Check if the dialogue has reached the end, update inventory accordingly
            if (dialogueIndex === currentDialogue.length) {
                if (currentDialogue === dialogues.cardGameWin) {
                    inventory[0].collected = 1;  // Canteen gang
                    sessionStorage.setItem("inventory", JSON.stringify(inventory));
                    console.log("Canteen gang collected");
                }
                // Save the game after collecting items
                inventoryIcons()
                saveGame();
            }
        }
    }

    function playCardGame() {
        const cardGameImage = document.getElementById("card-game-image");
        const win = Math.random() > 0.5; 
        if (win) {
            cardGameImage.src = "images/WinningCards.png";
            startDialogue("cardGameWin");
        } else {
            cardGameImage.src = "images/LosingCards.png";
            startDialogue("cardGameLose");
        }
        cardGameImage.style.display = "block"; // Ensure it's visible
    }

    // Show the required buttons
    function showButtons(...buttonsToShow) {
        const allButtons = [
            tableButton,
            staffButton,
            tradeButton,
            nothingButton,
            leaveButton,
            continueButton,
            backButton, 
            acceptCardGameButton,
            declineCardGameButton,
            mainButton, 
            sideButton,
            kitchenButton, 
            dodgeButton,
            headButton
        ];

    // First, hide all buttons
    allButtons.forEach(button => button.classList.add("hidden"));

    // Show only the specified buttons
    buttonsToShow.forEach(button => button.classList.remove("hidden"));

    }

    // Event Listeners for buttons
    tableButton.addEventListener("click", async () => {
        await startDialogue("table");
    });

    staffButton.addEventListener("click", async () => {
        await startDialogue("staff");
    });

    tradeButton.addEventListener("click", async () => {
        await startDialogue("trade");
    });

    nothingButton.addEventListener("click", async () => {
        await startDialogue("nothing");
    });

    acceptCardGameButton.addEventListener("click", () => {
        playCardGame();
    });
    
    declineCardGameButton.addEventListener("click", async () => {
        await printText(`Gang Leader: "Chicken, huh? Get outta here. *The gang have turned on you and beat you up*"`);
        showButtons(backButton);
    });

    continueButton.addEventListener("click", async () => {
        await continueDialogue();
    });

    leaveButton.addEventListener("click", async () => {
        await startDialogue("leave");
    });

    mainButton.addEventListener("click", async () => {
        await startDialogue("caughtByPolice");
        showButtons(backButton); // Show back button so the player can retry
    });
    
    const timerDisplay = document.getElementById("timer-display");

    sideButton.addEventListener("click", async () => {
        textBox.innerHTML = "You sneak through the side door, avoiding detection. However, a guard appears from the corner! Click the Dodge button quickly!";
    
        // Hide other buttons and show the dodge button
        showButtons(dodgeButton);
        
        // Reset dodge state
        isDodged = false;
    
        // Start countdown (Player has 3 seconds to react)
        let timeLeft = 3;
        timerDisplay.innerText = `Time left: ${timeLeft}s`;
        timerDisplay.classList.remove("hidden");
    
        escapeTimer = setInterval(() => {
            timeLeft--;
            timerDisplay.innerText = `Time left: ${timeLeft}s`;
    
            if (timeLeft <= 0) {
                clearInterval(escapeTimer);
                if (!isDodged) {
                    // Player failed to dodge
                    startDialogue("caughtByPolice");
                    showButtons(backButton); // Allow retry
                }
            }
        }, 1000);
    });
    
    // Handle Dodge Button Click
    dodgeButton.addEventListener("click", async () => {
        clearInterval(escapeTimer); // Stop the timer immediately when clicked
        isDodged = true; // Player successfully dodged
        timerDisplay.classList.add("hidden"); // Hide timer
        dodgeButton.classList.add("hidden"); // Hide dodge button

    // Add Rock Spud to inventory
    inventory[3].collected = 1;  
    sessionStorage.setItem("inventory", JSON.stringify(inventory));
    console.log("Rock Spud collected!");

    inventoryIcons()
    saveGame();
    
        // Show success message and allow progress
        await printText("Well done! You're one step closer! You can now head for a wash if you have acquired all items.");
        showButtons(backButton); 
    });
    
    kitchenButton.addEventListener("click", async () => {
        await startDialogue("kitchenRoute");
        showButtons(backButton);
    });
    

    backButton.addEventListener("click", () => {
        window.location.href = "cellBlock.html";  // Redirect back to cell block page
    });

    headButton.addEventListener("click", () => {
        window.location.href = "infirmary.html";  // Direct to infirmary page
    });

    if (dialogues.intro) {
        startDialogue("intro");
    } else {
        console.error("Dialogues not found for intro");
    }

    });

