document.addEventListener('DOMContentLoaded', function() {
    const textElement = document.getElementById('p-text');
    const nextButton = document.getElementById('next-btn');
    const yesButton = document.getElementById('yes-btn');
    const noButton = document.getElementById('no-btn');
    const backButton = document.getElementById('back-btn');

    //accessability buttons
    const enlargeTextButton = document.getElementById('enlarge-text-btn');
    const resetTextButton = document.getElementById('reset-text-btn');

    //For testing only! Remove this line when done testing
    //  playerId = 1;
    currentRoom = "infrimary";
    sessionStorage.setItem("currentRoom", currentRoom);
    //  sessionStorage.setItem("playerId",playerId);
    //  createGame();
    //     loadGame();
     inventoryIcons();


    inventory = JSON.parse(sessionStorage.getItem('inventory'));

    

    const userName = sessionStorage.getItem("forename") || 'John'; // john is a stand in name if there isnt a username in session storage
    console.log("User Name:" + userName);
    

    const messages = [
        `Nurse: "You took one heck of a beating, what happened to you?"`,
        `${userName}: "Talked to the wrong people apparently."`,
        `Nurse: "Apparently so, let's get you bandaged up and we can discuss pain treatment."`,
        `${userName}: "Appreciate it."`,
        `Nurse: "Alright, let's start with cleaning these wounds. This might sting a bit, but we need to make sure there's no infection."`,
        `${userName}: "Go ahead. I've been through worse."`,
        `Nurse: "Tough guy, huh? Well, you're in good hands now. Where exactly did this happen?"`,
        `${userName}: "Happened in the canteen, I went up to a table of guys and guess they weren't impressed by what I said."`,
        `Nurse: "You should be more careful about who you talk to in here."`,
        `${userName}: "I'm aware."`,
        `Nurse: "I've done all I can in terms of cleaning the wounds, I'm going to give you some painkillers to take the edge off."`,
        `${userName}: "Thanks."`,
        `Nurse: "Apart from the obvious injuries, anything else hurt?"`
    ];

    let currentIndex = 0;

    nextButton.addEventListener('click', () => {
        if (currentIndex < messages.length) {
            textElement.textContent = messages[currentIndex];
            currentIndex++;
        }else{
            nextButton.classList.add('hidden'); // Hide the next button
            yesButton.classList.remove('hidden'); // Show the yes button
            noButton.classList.remove('hidden'); // Show the no button
        }
    }
    );

    yesButton.addEventListener('click', () => {
        textElement.innerHTML = `${userName}: "Yeah, I've noticed a ringing noise ever since I woke up here."<br>
            Nurse: "That's to be expected. You did take one hell of a beating. Can't fix that, I'm afraid."`;
        yesButton.classList.add('hidden'); // Hide the yes button
        noButton.classList.add('hidden'); // Hide the no button
        backButton.classList.remove('hidden'); // Show the back button
        
        itemsCollected();
    });

    noButton.addEventListener('click', () => {
        textElement.innerHTML = `${userName}: "No, I'm fine apart from the obvious injuries."<br>
            Nurse: "Good to hear. I'll leave you to rest now."`;
        yesButton.classList.add('hidden'); // Hide the yes button
        noButton.classList.add('hidden'); // Hide the no button
        backButton.classList.remove('hidden'); // Show the back button
        
        if (inventory[9].collected == 0) {
            itemsCollected();
        }
        
        
    
        backButton.addEventListener('click', () => {
            // Redirect to the Cell block page
            window.location.href = 'cellBlock.html';
        });
    
    });

    function itemsCollected() {

        // Ensure inventory[9] exists
        if (!inventory[9]) {
            inventory[9] = { collected: 0 };
        }

        // Mark painkillers as collected
        inventory[9].collected = 1;
        sessionStorage.setItem("inventory", JSON.stringify(inventory)); // Save updated inventory

        // Log after updating
        console.log("Updated Inventory:", JSON.parse(sessionStorage.getItem("inventory")));
        console.log("Painkillers collected:", inventory[9].collected);
        inventoryIcons();

        if (inventory[9].collected == 1) {
            console.log("Painkillers successfully collected!");
            printSessionStorage(); // Ensure this function doesn't reset inventory
        } else {
            console.log("ERROR: Painkillers not collected.");
        }
        
    }

    // Accessability buttons
    
    // Default font size
    const defaultFontSize = "16px";

    // Enlarge text
    enlargeTextButton.addEventListener('click', function () {
        const currentFontSize = window.getComputedStyle(textElement).fontSize;
        const newFontSize = parseFloat(currentFontSize) + 2; // Increase font size by 2px
        textElement.style.fontSize = `${newFontSize}px`;
    });

    // Reset text size to default
    resetTextButton.addEventListener('click', function () {
        textElement.style.fontSize = defaultFontSize;
    });

});