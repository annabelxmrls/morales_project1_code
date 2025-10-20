const W = 950, H = 650;

// bomb movement
let gameOver = false;
let movement = 0.01;
let movementSpeed = 0.0003;

// start screen 
let startGame = false;

// bomb design
let purpleBomb = { 
    x: 0, y: 0, r: 35, vy: 2, held: false, offX: 0, offY: 0, 
    kind: 'purple', colorFill: '#B4ADEA' 
};

let greenBomb = { 
    x: 0, y: 0, r: 35, vy: 2, held: false, offX: 0, offY: 0, 
    kind: 'green', colorFill: '#2BC283' 
};

// score
let score = 0;

// lives
let lives = 3;

// game over message
let gameOverMessage = '';


function setup(){
    createCanvas(W, H);
    resetBomb(purpleBomb);
    resetBomb(greenBomb);
}

function draw(){

    // start screen
    if (!startGame) {
        background(150);
        colorZones();
        displayBomb(purpleBomb);
        displayBomb(greenBomb);
        showStart();
        return;
    }

    // game over test
    if (gameOver) {
        colorZones();
        displayBomb(purpleBomb);
        displayBomb(greenBomb);
        showGameOver();
        return;
    }

    background(150);
    colorZones();

    // score design
    fill('#2e2663ff');
    noStroke();
    textSize(30);
    textStyle(BOLD);
    text("Score: " + score, 150, 30);

    // lives design
    fill('#13402dff');
    noStroke();
    textSize(30);
    textStyle(BOLD);
    text("Lives: " + lives, 790, 30);

    // update bombs on screen
    displayBomb(purpleBomb);
    updateBomb(purpleBomb);

    displayBomb(greenBomb);
    updateBomb(greenBomb);

    // speed movement
    movement += movementSpeed;
    movement = constrain(movement, 0.01, 0.5);
}

function colorZones(){
    
    // colored zones
    strokeWeight(6);
    stroke('#645ba1ff'); 
    fill('#B4ADEA');      
    rect(0, 0, 325, H); 

    stroke('#226f4fff');  
    fill('#2BC283');     
    rect(W-325, 0, 325, H); 
}

function displayBomb(b){

    //bomb design
    if (b.kind === 'purple') { stroke('#645ba1ff'); fill('#B4ADEA'); }
    else { stroke('#226f4fff'); fill('#2BC283'); }

    strokeWeight(5);
    circle(b.x, b.y, b.r * 2);
}

function updateBomb(b){
    //actual movement loop
    if (!b.held) {
        b.vy += movement;
        b.y += b.vy;
    } 
    // lives when bomb hits ground
    if (b.y > H - b.r) {
        lives = max(0, lives-1);
        if (lives <= 0) {
            endGame('You let 3 bombs hit the ground!\n\nPress R to restart');
        } else {
            resetBomb(b);
        }
    }
}

function resetBomb(b){
    //loop 
    b.x = random(360, W - 360);
    b.y = -b.r - random(60, 180);
    b.vy = random(1.5, 2.8);
    b.held = false;
}

//  start/end screens
function showOverlay(title, subtitle){
    noStroke();
    fill(0,180);
    rect(0,0,W,H);
    fill(255);
    textAlign(CENTER, CENTER);

  // title
    textSize(64);
    textStyle(BOLD);
    text(title, W/2, H/2 - 60);

  // subtitle
    textSize(24);
    textStyle(NORMAL);
    text(subtitle, W/2, H/2 + 20);
}

    // start
    function showStart(){
        showOverlay(
            'SORT THE BOMBS',
            '\n\n← Left = Purple   |  Green = Right →\nHint: Do not let too many bombs hit the ground!\n\nClick or Press Space/Enter to start'
        );
    }

    // game over 1
    function showGameOver(){
        showOverlay(
            'GAME OVER',
            gameOverMessage || 'You placed the bomb in the wrong place!\n\nPress R to restart'
        );
    }

    // game over 2
    function endGame(reason){
        gameOver = true;
        gameOverMessage = reason;
    }


// 
//user interaction
//

function mousePressed(){
    if (!startGame) {
        startGame = true;
        return;
    }
    if (gameOver) return;

    //target area
    if (dist(mouseX,mouseY,purpleBomb.x,purpleBomb.y) < purpleBomb.r + 15){
        purpleBomb.held = true;
        purpleBomb.offX = purpleBomb.x - mouseX;
        purpleBomb.offY = purpleBomb.y - mouseY;
    } else if (dist(mouseX,mouseY,greenBomb.x,greenBomb.y) < greenBomb.r + 15){
        greenBomb.held = true;
        greenBomb.offX = greenBomb.x - mouseX;
        greenBomb.offY = greenBomb.y - mouseY;
    }
} 

function mouseDragged(){
    if (gameOver || !startGame) return;

    //drag and move bomb
    if (purpleBomb.held) {
        purpleBomb.x = mouseX + purpleBomb.offX;
        purpleBomb.y = mouseY + purpleBomb.offY;
    }
    if (greenBomb.held) {
        greenBomb.x = mouseX + greenBomb.offX;
        greenBomb.y = mouseY + greenBomb.offY;
    }
}

function mouseReleased() {

    //drop and place bomb
    if (gameOver || !startGame) return;

    if (purpleBomb.held) {
        handleDrop(purpleBomb);
        purpleBomb.held = false;
    }
    if (greenBomb.held) {
        handleDrop(greenBomb);
        greenBomb.held = false;
    }
}

function handleDrop(b) {
    //zone checker
    let inLeft  = (b.x - b.r >= 0)   && (b.x + b.r <= 400);
    let inRight = (b.x - b.r >= W - 400) && (b.x + b.r <= W);

    // height for less sensitive zone checker
    let inHeight = (b.y >= 0 && b.y <= 700);

     //correct  zone checker
    let correct =
        (b.kind === 'purple' && inLeft) ||
        (b.kind === 'green'  && inRight);

    if (correct) {
        score++;
        resetBomb(b);  //continue
    } else {
        endGame('You placed the bomb in the wrong place!\nPress R to restart'); //game over
    }
}

function keyPressed() {
  if ((key === ' ' || keyCode === ENTER) && !startGame) {
    startGame = true;
    return;
  }

  if (key === 'r' || key === 'R') {
    //restart game
    gameOver = false;
    movement = 0.01;
    score = 0;
    lives = 3;
    resetBomb(purpleBomb);
    resetBomb(greenBomb);
    background(150);
    startGame = true;          
  }
}
