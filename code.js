"use strict";

function getCanvasContext(){
    let canvas = document.getElementById("gameWindow");
    let ctx = canvas.getContext("2d");
    canvas.height = window.innerHeight;
    canvas.width = window.innerWidth;
    return [canvas,ctx];
}

class Object{
    constructor(image,x,y,width,height){
        this.image = image;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    update(game){

    }

    draw(ctx){
        ctx.drawImage(this.image,this.x,this.y,this.width,this.height);
    }

    mouseMove(game){

    }

    click(game){

    }
}

class Block extends Object{
    constructor(image,x,y,col,row){
        let blockSize = 100;
        x = x + col * blockSize;
        y = y + row * blockSize;
        super(image,x,y,blockSize,blockSize);
        this.col = col;
        this.row = row;
        this.resource = null;
        this.multiplier = 1;
    }

    update(game){

    }

    draw(ctx){
        super.draw(ctx);
    }

    click(game){
        if(game.collidesX(this,{x:game.mouse.x,y:game.mouse.y,width:0,height:0}) && game.collidesY(this,{x:game.mouse.x,y:game.mouse.y,width:0,height:0})){
            this.mine(game);
            return;
        }
    }

    mine(game){
        game.grid.removeBlock(this.col,this.row);
        game.inventory.addResource(this.resource,this.multiplier);
        return
    }
}

class DirtBlock extends Block{
    constructor(x,y,col,row){
        let image = document.getElementById("dirtBlock");
        super(image,x,y,col,row);
        this.resource = "dirt";
    }
}

class ClayBlock extends Block{
    constructor(x,y,col,row){
        let image = document.getElementById("clayBlock");
        super(image,x,y,col,row);
        this.resource = "clay";
    }
}

class Grid{
    constructor(x,y,rows,columns){
        this.x = x;
        this.y = y;
        this.rows = rows;
        this.columns = columns;
        this.grid = [];
        for(let col=0; col < this.columns; col++){
            this.grid[col] = [];
            for(let row=0; row < this.rows; row++){
                if(Math.random() < 0.5){
                    this.addBlock(new DirtBlock(this.x,this.y,col,row),col,row);
                }
                else{
                    this.addBlock(new ClayBlock(this.x,this.y,col,row),col,row);
                }
            }
        }
        this.empty = [];
        this.respawnTime = 5;
        this.counter = 0;
    }

    addBlock(block,col,row){
        this.grid[col][row] = block;
    }

    removeBlock(col,row){
        this.grid[col][row] = null;
        this.empty.push([col,row]);
    }

    update(game){
        for(let col=0; col < this.columns; col++){
            for(let row=0; row < this.rows; row++){
                if(this.grid[col][row] !== null){
                    this.grid[col][row].update(game);
                }
            }
        }
        let deltaTime = 1/60;
        this.counter += deltaTime;
        if(this.counter >= this.respawnTime){
            for(let empty=0; empty < this.empty.length; empty++){
                let col = this.empty[empty][0];
                let row = this.empty[empty][1];
                if(Math.random() < 0.5){
                    this.addBlock(new DirtBlock(this.x,this.y,col,row),col,row);
                }
                else{
                    this.addBlock(new ClayBlock(this.x,this.y,col,row),col,row);
                }
            }
            this.empty = [];
            this.counter = 0;
        }
    }

    draw(ctx){
        for(let col=0; col < this.columns; col++){
            for(let row=0; row < this.rows; row++){
                if(this.grid[col][row] !== null){
                    this.grid[col][row].draw(ctx);
                }
            }
        }
    }

    mouseMove(game){

    }

    click(game){
        for(let col=0; col < this.columns; col++){
            for(let row=0; row < this.rows; row++){
                if(this.grid[col][row] !== null){
                    this.grid[col][row].click(game);
                }
            }
        }
    }
}

class Inventory{
    constructor(){
        this.resources = {"dirt" : 0,"clay" : 0};
        this.multipliers = {"dirt" : 1,"clay" : 1};
    }

    addResource(resource,amount){
        if(this.resources[resource] !== undefined){
            this.resources[resource] += this.multipliers[resource] * amount;
        }
    }

    removeResource(resource,amount){
        if(this.resources[resource] !== undefined && this.resources[resource] > 0){
            this.resources[resource] -= amount;
        }
    }
}

class PowerUpHandler{
    update(game){
        if(game.inventory.resources["dirt"] >= 10){
            game.inventory.removeResource("dirt",10);
            game.inventory.multipliers["dirt"] += 1;
        }
    }

    mouseMove(game){

    }

    click(game){

    }
}

class Game{
    constructor(){
        [this.canvas,this.ctx] = getCanvasContext();
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.toUpdate = [];
        this.toDraw = [];
        this.keysPressed = {"w" : false, "a": false, "s": false, "d": false};
        this.mouse = {x : 0, y : 0};
    }

    collidesX(object1,object2){
        return object1.x + object1.width >= object2.x && object1.x <= object2.x + object2.width;
    }

    collidesY(object1,object2){
        return object1.y + object1.height >= object2.y && object1.y <= object2.y + object2.height
    }

    update(){
        for(let object of this.toUpdate){
            object.update(this);
        }
    }

    draw(){
        this.ctx.clearRect(0,0,this.width,this.height);
        for(let object of this.toDraw){
            object.draw(this.ctx);
        }
    }

    loop(){
        this.update();
        this.draw();
        requestAnimationFrame(this.loop.bind(this));
    }

    start(){
        document.addEventListener("keydown", this.handleKeyDown.bind(this));
        document.addEventListener("keyup", this.handleKeyUp.bind(this));
        document.addEventListener("mousemove", this.handleMouseMove.bind(this));
        document.addEventListener("click", this.handleClick.bind(this));
        let rows = 5;
        let columns = 5;
        let blockSize = new Block(null,0,0,0,0).width;
        let x = (this.width - (columns * blockSize)) / 2;
        let y = (this.height - (rows * blockSize)) / 2;
        this.grid = new Grid(x,y,rows,columns);
        this.toUpdate.push(this.grid);
        this.toDraw.push(this.grid);
        this.inventory = new Inventory();
        this.powerUpHandler = new PowerUpHandler();
        this.toUpdate.push(this.powerUpHandler);
        this.loop();
    }

    handleKeyDown(event){
        if(this.keysPressed[event.key] !== undefined){
            this.keysPressed[event.key] = true;
        }
    }

    handleKeyUp(event){
        if(this.keysPressed[event.key] !== undefined){
            this.keysPressed[event.key] = false;
        }
    }

    handleMouseMove(event){
        this.mouse.x = event.clientX;
        this.mouse.y = event.clientY;
        for(let object of this.toUpdate){
            object.mouseMove(this);
        }
    }

    handleClick(event){
        this.mouse.x = event.clientX;
        this.mouse.y = event.clientY;
        for(let object of this.toUpdate){
            object.click(this);
        }
    }
}

let game = new Game();
game.start();