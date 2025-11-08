document.addEventListener('DOMContentLoaded', function() {
    const textElement = document.getElementById('p-text');
    const nextButton = document.getElementById('next-btn');
    const canteenButton = document.getElementById('canteen-btn');
    const yardButton = document.getElementById('yard-btn');
    const wardenButton = document.getElementById('wardonsOffice-btn');
    const pbButton = document.getElementById('PrisonBreak-btn');

    inventory = JSON.parse(sessionStorage.getItem('inventory'));
    console.log(inventory);
    console.log(JSON.parse(sessionStorage.getItem('inventory')));
    inventoryIcons();

    //accessability buttons
    const enlargeTextButton = document.getElementById('enlarge-text-btn');
    const resetTextButton = document.getElementById('reset-text-btn');

    // Game body and footer
    const gameBody = document.getElementById('gameBody'); // Target the gameBody container
    const footer = document.getElementById('footer'); // Target the footer element

    const dimPageButton = document.getElementById('dim-page-btn');
    const dimOverlay = document.getElementById('dim-overlay');
    

    const userName = sessionStorage.getItem("forename") || 'John'; // john is a stand in name if there isnt a username in session storage
    console.log("User Name:" + userName);
    let currentRoom = "cellBlock";
    sessionStorage.setItem("currentRoom", currentRoom);

    const messages = [
        `Cell mate(Andy)- "${userName}, I have a plan to get out of here"`,
        `${userName} - "What now Andy"`,
        `Andy- "I'm serious, I have a plan"`,
        `${userName}- "Fine, what's this 'plan' that you have"`,
        `Andy- "Right so, we have two ways to get out of here, a loud way or the quiet way."`,
        `${userName} - "What's the loud way?"`,
        `Andy- "We take over the prison during a prison riot and then just walk out the front door"`,
        `${userName}- "And the quiet way?"`,
        `Andy- "You sneak into the warden's office, grab his uniform and car keys."`,
        `${userName}- "And what makes you so confident that this plan of yours will work? And who else have you told about this?"`,
        `Andy- "I've checked everything out. All you need to do is set it in motion. Think about it. We are here for the rest of our lives, what have we got to lose?"`,
        `${userName}- "Fine, I'll go along with your plan. So what first?"`,
        `Andy- "It's up to you, where do you want to start?"`
    ];

    let currentIndex = 0;
    let opening = sessionStorage.getItem("opening") || 0;

    if (opening != 0) {
        nextButton.classList.add('hidden'); // Hide the next button
        canteenButton.classList.remove('hidden'); // Show the canteen button
        yardButton.classList.remove('hidden'); // Show the yard button
        wardenButton.classList.remove('hidden'); // Show the warden button
        pbButton.classList.remove('hidden'); // Show the prison break button
    }

    nextButton.addEventListener('click', () => {
        if (currentIndex < messages.length) {
            textElement.textContent = messages[currentIndex];
            currentIndex++;
        } else {
            nextButton.classList.add('hidden'); // Hide the next button
            canteenButton.classList.remove('hidden'); // Show the canteen button
            yardButton.classList.remove('hidden'); // Show the yard button
            wardenButton.classList.remove('hidden'); // Show the warden button
            pbButton.classList.remove('hidden'); // Show the prison break button
            opening = 1;
            sessionStorage.setItem("opening", opening); // Store the opening state
            console.log("Opening daialog completed and stored in session storage");
        }
    });

    canteenButton.addEventListener('click', () => {
        // Link to canteen page
        textElement.innerHTML = `${userName}: "To the canteen."`;
        canteenButton.classList.add('hidden'); // Hide the canteen button
        yardButton.classList.add('hidden'); // Hide the yard button
        nextButton.classList.add('hidden'); // Hide the next button
        wardenButton.classList.add('hidden'); // Hide the warden button
        pbButton.classList.add('hidden'); // Hide the prison break button
        window.location.href = '\canteen.html';
    });

    yardButton.addEventListener('click', () => {
        // Link to Yard
        textElement.innerHTML = `${userName}: "To the yard."`;
        canteenButton.classList.add('hidden'); // Hide the canteen button
        yardButton.classList.add('hidden'); // Hide the yard button
        nextButton.classList.add('hidden'); // Hide the next button
        wardenButton.classList.add('hidden'); // Hide the warden button
        pbButton.classList.add('hidden'); // Hide the prison break button
        window.location.href = '\courtYard.html';
    });

    wardenButton.addEventListener('click', () => {
        // Link to warden's office
        textElement.innerHTML = `${userName}: "To the warden's office."`;
        canteenButton.classList.add('hidden'); // Hide the canteen button
        yardButton.classList.add('hidden'); // Hide the yard button
        nextButton.classList.add('hidden'); // Hide the next button
        wardenButton.classList.add('hidden'); // Hide the warden button
        pbButton.classList.add('hidden'); // Hide the prison break button
        window.location.href = '\wardenOffice.html';
    });

    if(inventory[0].collected == 1){
        pbButton.addEventListener('click', () => {
            // Link to prison break
            textElement.innerHTML = `${userName}: "Prison break time."`;
            canteenButton.classList.add('hidden'); // Hide the canteen button
            yardButton.classList.add('hidden'); // Hide the yard button
            nextButton.classList.add('hidden'); // Hide the next button
            wardenButton.classList.add('hidden'); // Hide the warden button
            pbButton.classList.add('hidden'); // Hide the prison break button
            window.location.href = '\prisonBreak.html';
        });
    }else if(inventory[1].collected == 1){
        pbButton.addEventListener('click', () => {
            // Link to prison break
            textElement.innerHTML = `${userName}: "Prison break time."`;
            canteenButton.classList.add('hidden'); // Hide the canteen button
            yardButton.classList.add('hidden'); // Hide the yard button
            nextButton.classList.add('hidden'); // Hide the next button
            wardenButton.classList.add('hidden'); // Hide the warden button
            pbButton.classList.add('hidden'); // Hide the prison break button
            window.location.href = '\prisonBreak.html';
        });
    }else{
        pbButton.addEventListener('click', () => {
            
            textElement.innerHTML = `${userName}: "I need to get more gang members first."`;
            
            
        });
    }

    

    

//     // Accessability buttons

//     // Default font size
//     const defaultFontSize = "16px";

    // // Enlarge text
    // enlargeTextButton.addEventListener('click', function () {
    //     const currentFontSize = window.getComputedStyle(textElement).fontSize;
    //     const newFontSize = parseFloat(currentFontSize) + 2; // Increase font size by 2px
    //     textElement.style.fontSize = `${newFontSize}px`;
    // });

    // // Reset text size to default
    // resetTextButton.addEventListener('click', function () {
    //     textElement.style.fontSize = defaultFontSize;
    // });

//     const toggleThemeButton = document.getElementById('toggle-theme-btn');
//        // Toggle theme
//        toggleThemeButton.addEventListener('click', function () {
//         gameBody.classList.toggle('dark-mode'); // Toggle dark mode on gameBody
//         footer.classList.toggle('dark-mode'); // Toggle dark mode on footer

//         // Save the user's preference in sessionStorage
//         if (gameBody.classList.contains('dark-mode')) {
//             sessionStorage.setItem('theme', '1');
//         } else {
//             sessionStorage.setItem('theme', '0');
//         }
//     });

//     // Toggle dim effect
//     dimPageButton.addEventListener('click', function () {
//         if (dimOverlay.style.display === 'none' || dimOverlay.style.display === '') {
//             dimOverlay.style.display = 'block'; // Show the dim overlay
//         } else {
//             dimOverlay.style.display = 'none'; // Hide the dim overlay
//         }
//     });
});