const textBox = document.getElementById("p-text");
const btnGrid = document.getElementsByClassName("btn-grid")[0];
const table = document.getElementById("table");
const timeLeft = document.getElementById("gameTimer");
// const leftBox = document.getElementById("gym")
const saveBtn = document.getElementById("saveAndQuitButton");
const gymNodes = [5,6,7,8,9,10,11,12];

let itemsCollectedHere = 0;
let score = 0;
let requriedScore = 2;
let highScore = parseInt(sessionStorage.getItem("bbScore"));
let currentNode = 1;
const userName = sessionStorage.getItem("forename");
const typingTime = 10;


document.addEventListener("DOMContentLoaded", async function() {
    // playerId = 1;
    sessionStorage.setItem("playerId",playerId);
    sessionStorage.setItem("currentRoom","courtYard");
    // await loadGame();
    inventory = JSON.parse(sessionStorage.getItem("inventory"));
    // for(let item of inventory){//for testing purposes
    //     //if(item.itemName === "painKillers"){
    //         item.collected++;
    //     //}
    // }
    checkInv();   
})

// saveBtn.addEventListener("click", () =>{
//     sessionStorage.setItem("inventory", JSON.stringify(inventory));
//     saveGame();
// })

function checkInv(){
    for(let item of inventory){
        console.log(item)
    }
}

async function updateNode(currentNode) {
    // leftBox.style.backgroundImage = "";
    inventoryIcons();
    const nodeInfo = dialogue.find(node => node.id === currentNode);
    while (btnGrid.firstElementChild){
        btnGrid.removeChild(btnGrid.firstElementChild);
    }
    // if(gymNodes.includes(currentNode)){
    //     timeLeft.style.backgroundImage = "url(Images/gym.png)";
    //     timeLeft.style.backgroundSize = "contain";
    // }
    await printText(nodeInfo.text);
   
    nodeInfo.buttons.forEach(option =>{
        
        if (displayOption(option)){
            const button = document.createElement("button");
            button.innerText = option.text;
            button.classList.add("btn");
            button.addEventListener("click", () => selectOption(option))
            btnGrid.appendChild(button)
        }
    })
}  
function displayOption(option){
    if (!option.requiredItem){
        return true;
    }else{
    console.log("Checking for required item")
        for (let item of inventory){
            if(item.itemName===option.requiredItem && parseInt(item.collected)>0){
                console.log("item is there");
                return true;
            }
        };
    }
    return false;
}

function printText(text){
    return new Promise((resolve, reject)=>{
        textBox.innerHTML = "";
        let index = 0;
        //coutesy of Jamie
         // Function that prints character one at a time and then calls itself after a certain time
         function printCharacter(){
            if (index < text.length){
                let character = text.charAt(index);
                if (character === "*"){
                    textBox.innerHTML += "<br>";
                }else if(character === "§"){
                    textBox.innerHTML += "<strong>";
                }else if(character === "±"){
                    textBox.innerHTML += "</strong>";
                }else{
                    textBox.innerHTML += character;
                }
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
    if(option.action===`shower`){
        window.location.href ="shower.html";
    };
    if(option.action===`die`){
        let deaths = parseInt(sessionStorage.getItem("deaths")|| 0);
        deaths ++;
        sessionStorage.setItem("deaths",deaths);
        console.log(sessionStorage.getItem("deaths"));  
    }
    if(option.action ===`clear`){
        timeLeft.innerHTML = "";
        
    }
    if(option.action===`saveQuit`){
        sessionStorage.setItem("inventory", JSON.stringify(inventory));
        saveGame();
    }
    if (option.addItem){
        for(let item of inventory){ 
            if(item.itemName === option.addItem && parseInt(item.collected)>0){
            console.log("already colleted the item")
            updateNode(21);
            return;
            }
             };
            }
        if(option.addItem){
        console.log("Attempting to add item")
        inventory.forEach(item =>{
            if(item.itemName === option.addItem && parseInt(item.collected)===0){
                console.log("item added")
               item.collected = 1;
               saveGame();
            }    
        });
    }
        sessionStorage.setItem('inventory', JSON.stringify(inventory));
        checkInv();
        
    
    if (option.game){
        game();
    }
    currentNode = option.nextNode;
    updateNode(currentNode)
}

function gameGrid(){
    for(let i =0;i<6;i++){
        let row = table.insertRow();
        for(let j=0;j<6;j++){
            let cell = row.insertCell();
            cell.innerHTML = "";
        }
    }
    table.style.backgroundImage = "url(Images/basketBallCourt.png)";
    table.style.backgroundSize = "contain";
    table.style.paddingBottom = "110px";
}

function shooter(){
    //resets the table from previous button
    document.querySelectorAll("td").forEach(cell => cell.innerHTML = "");
    let randomCol = Math.floor(Math.random() * 6);
    let randomRow = Math.floor(Math.random() * 6);
    let box = table.rows[randomRow].cells[randomCol];
    let button = document.createElement("button");
    button.style.border = "0px";
    button.style.width = "50px";
    button.style.height = "50px";
    button.style.borderRadius = "20px";
    let basketball = document.createElement("img");
    basketball.src = "Images/basketBall.png";
    basketball.alt = "basketball";
    basketball.style.width = "50px";
    basketball.style.height = "50px";
    basketball.style.borderRadius = "20px";
    button.addEventListener("click", () => {score ++;
         basketball.src = "Images/goodShot.png";
    });
    button.appendChild(basketball);
    box.appendChild(button);
}

function game(){
    gameGrid();
    let timer =10;
    const countDown = setInterval(() => {
        timeLeft.innerHTML = `Time Left: ${timer}`;
        if (timer % 1 === 0){
            shooter();
        }
        timer --;
        if (timer < 0){
            clearInterval(countDown);
            timeLeft.innerHTML = `You Scored: ${score}!, Previous High Score: ${highScore} `;
            table.removeChild(table.firstElementChild);
            checkScore();
        }
    },1000);    
}
function checkScore(){
    if (score>=requriedScore){
        currentNode = 14
    }else{
        currentNode = 16;
    }
    // let highScore = parseInt(sessionStorage.getItem("bbScore"));
    if (score>highScore){
        sessionStorage.setItem("bbScore",score);
    }
    table.style.backgroundImage = "";
    updateNode(currentNode);
}
const dialogue = [{
    id:1,
    text:`You enter the court yard and see all the inmates scattered around. Two places however catch your eye. There seems to be a game of basketball going on at one side and a outdoor gym at the other.
    Where do you want to go?`, 
    buttons:[{
        text:"BasketBall",
        nextNode:2,
    },
    {
        text:"Gym",
        nextNode:5,
    }]
},
{
    id:2,
    text:`${userName} - "Alright lads, mind if i join in?"*
    Baller Inmate - "Are you sure you can ball? We take this pretty seriously!"*`,
    buttons:[{
        text:"Of course I can ball",
        nextNode:3,
    },
    {
        text:"Hmm I'm not sure, maybe I'll come back later",
        nextNode:4,
    }]
},
{
    id:3,
    text:`${userName} - "Let's ball!"*
    You will need to score at least 6 baskets in the 30 second game to gain the prisoners respect`,
    buttons:[{
        text:"lets play",
        game:true,
    }]
    
},
{
    id:4,
    text:`Bulky inmate - "You not fancy playing ball small fry! Come over here and get some size built on you!"*`,
    buttons:[{
        text:"Go get wham",
        nextNode:5,
    },
    {
        text:"Be scared and go sit in a corner",
        nextNode:22,
    }]
},
{
    id:5,
    text:`You arrive to the gym and see two groups, one is doing lower body and the other seems to be hitting bench prs*
    ${userName}-"Hmm... what shall we train today?"`,
    buttons:[{
        text:"Train lower body",
        nextNode:6,
    },
    {
        text:"BENCH PR RAHHH",
        nextNode:10,
    }]
},
{
    id:6,
    text:`You walk over to the squat rack*
    ${userName} - "Hey, could i work in with yous here"*
    Quadzilla inmate - "Yeah but we aren't lowering the weight so you better be strong enough"*
    ${userName} - "Sounds good, I'll be fine"*`,
    buttons:[{
        text:"Continue",
        nextNode:7,
    }]
},
{
    id:7,
    text:`You finish squatting and notice an old inmate sitting on a bench in the corner*
    Do you ask about him or just head for the showers?`,
    buttons:[{
        text:"Yes",
        nextNode:8,
    },
    {
        text:"No, I stink",
        nextNode:20,
    }]
},
{
    id:8,
    text:`${userName} - "Hey, who's the old fart in the corner?"*
    Quadzilla inmate - "He's been inside longer than anyone, but recently just complained about how sore he is, always moans about wanting painkillers but the nurse wont give him any"*`,
    buttons:[{
        text:"Speak to him",
        requiredItem: "painKillers",
        addItem: "keyCard",
        nextNode:9,
    },
    {
        text:"Go to the showers",
        nextNode:20,
    },{
        text:"Try basketball",
        nextNode:2,
    }]
},
{
    id:9,
    text:`${userName} - "Hey old timer, if I happened to have some painkillers what's in it for me?"*
    Old Timer - "Trust me kid, I've a special keycard that can get you into some restricted areas"*
    ${userName} - "Sounds good to me"*
    You hand over the painkillers and he hands you the keycard`,
    buttons:[{
        text:"Go to the showers",
        // addItem: "keyCard",
        nextNode:20,
    },{
        text:"Try basketball",
        // addItem: "keyCard",
        nextNode:2,
    },
    console.log(inventory),
]
},{
    id:10,
    text:`${userName} - "Mind if I get under the bar"*
    Bench Beast - "Yeah but this ain't a light weight, do you want a spot?"*`,
    buttons:[{
        text:"Yes please",
        nextNode:11,
    },
    {
        text:"No ego lift",
        nextNode:12,
        action:`die`,
    }]
},
{
    id:11,
    text:`You fail the lift but the spotter helps you out
    ${userName} - "Thanks for that, I'll maybe leave yous to it"*`,
    buttons:[{
        text:"Go to the showers",
        nextNode:20,
    },{
        text:"Try basketball",
        nextNode:2,
    },{
        text:"Go hit lower body",
        nextNode:6,
    }]
},{
    id:12,
    text:`You fail the lift and the bar falls on your chest, crushing you like an insect*
    You have died due to ego lifting`,
    buttons:[{
        text:"Return to last save",
        nextNode:1,//need to change when save system is implemented
    },
    {
        text:"Save and quit",
        action: `saveQuit`,// need to change when save and quit is implemented
    }]
},{
    id:13,
    text:`You decide its time to head to the showers and get washed up`,
    buttons:[{
        text:"Continue",
        nextNode:20,// will also need to change to point to the showers
    }]
},{
    id:14,
    text:`Game over, well done you have earned the baller inmates respect`,
    buttons:[{
        text:"Continue",
        addItem: "courtyardGang",
        nextNode:15,
    }]
},
{
    id:15,
    text:`Baller Inmate: "Well darn little man you sure can shoot"*
    ${userName}: "Cheers lad, told you i could ball"*
    Baller Inmate: "You sure did, if you ever need anything give us a shout!"*
    You collected a gang item!`,
    buttons:[{
        text:`Head to the showers`,
        nextNode:20,
        action: `clear`,
    },{
        text:`Head to the gym`,
        nextNode: 5,
        action: `clear`,
    },{
        text:`Play again`,
        nextNode: 3,     
        action: `clear`,
    }]
}
,{
    id: 16,
    text:`Unfortunately you are not a baller and the inmates are laughing at you, what do you do now?`,
    buttons:[{
        text:`Try again`,
        nextNode: 3,
        action: `clear`,
    },{
        text:`Go cry in the showers`,
        nextNode: 20,
        action: `clear`,
    }]
},{
    id:20,
    text:`You head to the showers`,
    buttons:[{
        text:`Shower time`,
        action: `shower`,
    }]
},{
    id:21,
    text:`You have alredy collected this item, what do you do instead?`,
    buttons:[{
        text:"Continue to showers",
        nextNode:20,
    },{
        text:"Go try basketball",
        nextNode:2,
    },{
        text: "Go to the gym",
        nextNode: 5,
    }]
},{
    id: 22,
    text:`You sit in the corner contemplating life. After thinking long and hard you decide to take action`,
    buttons:[{
        text:`Go to the gym`,
        nextNode: 5,
    },{
        text:`Go ball out`,
        nextNode:2,
    }]
}
    

]
updateNode(1);
