// for testing ONLY! Remove this line when done testing
//  sessionStorage.clear();
document.addEventListener('DOMContentLoaded', async function() {
    // playerId = 1;
    currentRoom = "shower";
    sessionStorage.setItem("currentRoom", currentRoom);
    // sessionStorage.setItem("playerId",playerId);
    // createGame();

    // await loadGame();
    inventoryIcons();

    inventory = JSON.parse(sessionStorage.getItem('inventory'));
    const textElement = document.getElementById('p-text');
    const nextButton = document.getElementById('next-btn');
    const backButton = document.getElementById('back-btn');
    const floorButton = document.getElementById('floor-btn');
    const talkButton = document.getElementById('talk-btn');
    const continueButton = document.getElementById('continue-btn');
    const keyGameButton = document.getElementById('keyGame-btn');

    //accessability buttons
    const enlargeTextButton = document.getElementById('enlarge-text-btn');
    const resetTextButton = document.getElementById('reset-text-btn');

     
    console.log(inventory);
    console.log(JSON.parse(sessionStorage.getItem('inventory')));

    const userName = sessionStorage.getItem("forename") || 'John'; // john is a stand in name if there isnt a username in session storage
    console.log("User Name:" + userName);

    const messages = [
        `${userName}: "That was a good workout, I should shower before I go back to the cell."`,
        `${userName}: "I need to get rid of this sweat."`,
        `${userName}: "I feel much better now."`,
        `${userName}: "Im just going to stand here for a bit, who knows the next time I'll get to shower."`
        
    ];

    const showerMessages = [
        `${userName}: "I should see if anyone knows where I can get some weapons from, Never know when they could be useful."`,
         `Inmate : "You looking for a weapon? I know where you can get one."`,
         `${userName}: "Where?"`,
         `Inmate : "There is talk of the guards having a secret stash of weapons hidden somewhere."`,
        `${userName}: "Where?"`,
        `Inmate : "I don't know, but I heard it was in some sort of armary."`,
        `${userName}: "Thanks for the info."`,
        `Inmate : "Just be careful, the guards are always watching."`,
        `${userName}: "I will, thanks."`,
        `Inmate : "Oh and by the way, I may be able to get the key to the armory for you."`,
        `${userName}: "Really? How?"`,
        `Inmate : "I keep a few guards on the payroll, I can ask him for you."`,
        `${userName}: "That would be great, thanks."`,
        `${userName}: "What's your name?"`,
        `Inmate : "I'm Bob."`,
        `${userName}: "Nice to meet you Bob. I have a feeling we are going to run into each other again"`
    ];

    let currentIndex = 0;
    let showerIndex = 0;

    nextButton.addEventListener('click', () => {
        if (currentIndex < messages.length) {
            textElement.textContent = messages[currentIndex];
            currentIndex++;
        }else{
            showerIndex = 0;
            nextButton.classList.add('hidden'); // Hide the next button
            floorButton.classList.remove('hidden'); // Show the floor button
            talkButton.classList.remove('hidden'); // Show the talk button
            backButton.classList.remove('hidden'); // Show the back button
        }
    });

    if(inventory[5].collected == 0){
        floorButton.addEventListener('click', () => {
            if(inventory[5].collected >0){
                console.log("paper clip already collected");
                textElement.innerHTML = `${userName}: "I've already have the paper clip."`;
            }else{
                console.log("Load GetKey game");
                getKey();
                floorButton.classList.add('hidden'); // Hide the floor button
            }
        });
    }else{
        console.log("paper clip already collected");
        textElement.innerHTML = `${userName}: "I've already have the paper clip."`;
    }
    

    function getKey() {
        let timeleft = 15; // can adjust this to make it harder or easier
        let clicksleft = 5; // can adjust this to make it harder or easier (5 seconds for sake of demonstration only 100 normally)
    
        keyGameButton.classList.remove('hidden');
        backButton.classList.add('hidden');
        talkButton.classList.add('hidden');
        textElement.innerHTML = `${userName}: "There looks to be a paper clip"`;
        textElement.innerHTML = `${userName}: "It's stuck in the drain... I need to pull it out!"`;
    
        // Countdown timer
        const timerInterval = setInterval(() => {
            timeleft--;
            // Show countdown on screen
            countdownElement.innerText = `Time Left: ${timeleft}s`;
    
            if (timeleft <= 0) {
                clearInterval(timerInterval);
                keyGameButton.classList.add('hidden');
                backButton.classList.remove('hidden');
                talkButton.classList.remove('hidden');
                floorButton.classList.remove('hidden');
                textElement.innerHTML = `${userName}: "I should have picked up that paper clip."`;
            }
        }, 1000);
    
        // Clicking to get the key
        keyGameButton.addEventListener('click', handleClick);
    
        function handleClick() {
            if (clicksleft > 0) {
                clicksleft--;
                // show click progress
                progressElement.innerText = `Clicks Left: ${clicksleft}`;
            }
    
            if (clicksleft === 0) {
                clearInterval(timerInterval); // Stop the timer
                keyGameButton.removeEventListener('click', handleClick); // Clean up
                keyGameButton.classList.add('hidden');
                backButton.classList.remove('hidden');
                talkButton.classList.remove('hidden');
                floorButton.classList.remove('hidden');
                
                //trigger the collection of the key
                 
                // Ensure inventory[5] exists
                if (!inventory[5]) {
                    inventory[5] = { collected: 0 };
                }

                // Mark key as collected
                inventory[5].collected = 1;
                sessionStorage.setItem("inventory", JSON.stringify(inventory)); // Save updated inventory

                // Log after updating
                console.log("Updated Inventory:", JSON.parse(sessionStorage.getItem("inventory")));
                console.log("Paper clip collected:", inventory[5].collected);

                if (inventory[5].collected == 1) {
                    console.log("Key collected");
                    textElement.innerHTML = `${userName}: "I got the paper clip, now what can I use it for?"`;
                    itemsCollected(); // Ensure this function also saves inventory
                } else {
                    console.log("ERROR: paper clip not collected");
                }
                
            }
        }
    }

  
        talkButton.addEventListener('click', () => {

           
            
             continueButton.classList.remove('hidden'); // Show the next button
             textElement.textContent = showerMessages[showerIndex];
             talkButton.classList.add('hidden'); // Hide the talk button
             backButton.classList.add('hidden'); // Hide the back button
             floorButton.classList.add('hidden'); // Hide the floor button
         });
            
   

    continueButton.addEventListener('click', () => {
        if (showerIndex < showerMessages.length) {
            textElement.textContent = showerMessages[showerIndex];
            showerIndex++;
        }else{
            continueButton.classList.add('hidden'); // Hide the next button
            backButton.classList.remove('hidden'); // Show the back button
            floorButton.classList.remove('hidden'); // Show the floor button
            talkButton.classList.remove('hidden'); // Show the talk button
        }
    });
    

    backButton.addEventListener('click', () => {
        // Redirect to the Cell block page
        window.location.href = '\cellBlock.html';
    });

    function itemsCollected() {
        inventoryIcons();

        console.log("Checking for collected items...");
        if (inventory[5].collected >0 ) {
            console.log("Key collected");
            // floorButton.removeEventListener("click", handleClick);
            printSessionStorage();
            sessionStorage.setItem('inventory', JSON.stringify(inventory));
        }
        if (inventory[2].collected >0) {
            console.log("Weapons collected2");
            // continueButton.removeEventListener("click", handleClick);
            printSessionStorage();
            sessionStorage.setItem('inventory', JSON.stringify(inventory));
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