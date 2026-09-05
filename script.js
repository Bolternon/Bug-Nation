const ROM = new Image();
//const OUTPUT = document.getElementById("GAME");
//const RENDER = OUTPUT.getContext("2d");
const DISPLAY = document.getElementById("GAME");
//document.createElement("canvas");
//DISPLAY.width = "320"; DISPLAY.height = "240";
const CTX = DISPLAY.getContext("2d");
let controller = {
  "_up":"W",
  "_down":"S",
  "_left":"A",
  "_right":"D",
  "_1":"2",
  "_2":"6"
};
let inputArray = [];
let inputDelay = 0;
let instance = null;
let frame = 0;
function startup() {
  /*Initialize Input Stream*/{
    document.addEventListener("keydown", (e) => {
      function removeDuplicatesFrom(array) {
        return Array.from(new Set(array));
      };
      (typeof e).toString() == "object" ? inputArray[inputArray.length] = e.key.toUpperCase(): inputArray[inputArray.length] = e;
      inputArray = removeDuplicatesFrom(inputArray);
    });
    document.addEventListener("keyup", (ex) => {
      inputArray = inputArray.filter(e => e !== ex.key.toUpperCase());
    });
  };
  /*Load the Atlas PNG into the ROM*/{
    ROM.src = "./atlas.png";
    ROM.onload = () => {
      if (instance) clearInterval(instance);
      instance = setInterval(main,(1000/30));
    };
  };
};
let game_scene = 0;
let screen_fade = 2;
let sceneframe1 = true;
function main() {
	CTX.fillStyle = "#ffffff";
    CTX.fillRect(0,0,320,240);
    switch(game_scene) {
    	case 0: mazeGame(); break;
    };
	//renderVideo();
    frame++;
    //console.log(Math.floor(frame/30));
    //console.log(`X:${bug.pos.x} | Y:${bug.pos.y} | C:${bug.center} | J:${bug.jump.t}`);
};
function renderVideo() {
	RENDER.fillStyle = "#00000018";
	RENDER.drawImage(DISPLAY,0,0,640,480);
	for (let i = 0; i < 480; i++) if (i%2 == frame%2) RENDER.fillRect(0,i,640,1);
};
const speed = [
	/*0*/[0,1,1],
	/*1*/[1,1,1],
	/*2*/[1,1,2],
	/*3*/[1,2,2],
	/*4*/[2,2,2],
	/*5*/[2,2,3],
	/*6*/[2,3,3],
	/*7*/[3,3,3],
];
let bug = {
	pos:{x:7,y:4,sy:0},/*Which Maze Tile*/
	dir:{set:0,cur:0},/*0=W;1=S;2=E;3=N*/
	center:0,/*Distance from Center Tile (-12=S/W;0=C;11=N/E)*/
	speed:2,/*Wait Time between Frames (RETCONNED)*/
	jump:{b:false,a:true,t:0,h:40},/*Jump Animation Tracker*/
	animation:{s:"normal",v:0}/*What is Bug Doing? Do we Revoke Input?*/
};
let ops = [];
class EnemyMazeAI {
	pos = {x:1,y:1,sy:0};
	dir = {set:2,cur:1};
	center = 0;
	speed = Math.floor(Math.random()*7);
	jump = {b:false,a:true,t:0,h:40};
	animation = {s:"normal",v:0};
};
function mazeGame() {
	if (sceneframe1) {
		for (let i = 0; i < 50; i++) {
			ops[i] = new EnemyMazeAI();
		};
		sceneframe1 = false;
	};


	for (let y = 0; y < MAZE_DATA[0].data.length; y++) for (let x = 0; x < MAZE_DATA[0].data[y].length; x++) {
		let spr = ops.filter(ops => ops.pos.x == x && ops.pos.y == y);
		if (x == bug.pos.x && y == bug.pos.y) spr[spr.length] = bug;
		spr.sort((a,b) => a.pos.sy - b.pos.sy)
		
		CTX.drawImage(ROM,
		0+(32*tileID(MAZE_DATA[0].data[y].charAt(x))[0]),
		128,
		32,40,
		(144-(bug.pos.x*24)+Math.floor(((bug.pos.y*24)+(bug.dir.cur%2==1?bug.center:0))/3)-(bug.dir.cur%2==0?bug.center:0))+(24*x)-(8*y),
		(108-(bug.pos.y*24)-(bug.dir.cur%2==1?bug.center:0))+(24*y)-(16*tileID(MAZE_DATA[0].data[y].charAt(x))[1]),
		32,40);

		for (let i = 0; i < spr.length; i++) {
			if (spr[i].jump.t >= 0 && tileType(MAZE_DATA[0].data[spr[i].pos.y].charAt(spr[i].pos.x)) == "floor")
			CTX.drawImage(
				ROM,32,0,16,8,
				(152-(bug.pos.x*24)+Math.floor(((bug.pos.y*24)+(bug.dir.cur%2==1?bug.center:0))/3)-(bug.dir.cur%2==0?bug.center:0)+(spr[i].pos.x*24)-Math.floor(((spr[i].pos.y*24)+(spr[i].dir.cur%2==1?spr[i].center:0))/3)+(spr[i].dir.cur%2==0?spr[i].center:0)),
				(116-(bug.pos.y*24)-(bug.dir.cur%2==1?bug.center:0)+(spr[i].pos.y*24)+(spr[i].dir.cur%2==1?spr[i].center:0)),
				16,8
			);
			CTX.drawImage(
				ROM,0,0,32,32,
				(144-(bug.pos.x*24)+Math.floor(((bug.pos.y*24)+(bug.dir.cur%2==1?bug.center:0))/3)-(bug.dir.cur%2==0?bug.center:0)+(spr[i].pos.x*24)-Math.floor(((spr[i].pos.y*24)+(spr[i].dir.cur%2==1?spr[i].center:0))/3)+(spr[i].dir.cur%2==0?spr[i].center:0)),
				(88-(bug.pos.y*24)-(bug.dir.cur%2==1?bug.center:0)+(spr[i].pos.y*24)+(spr[i].dir.cur%2==1?spr[i].center:0)-spr[i].jump.t),
				32,32
			);
		};
	};


	for (let j = 0; j < ops.length; j++) {
		switch (ops[j].animation.s) {
			case "normal":{
				for (let i = 0; i < speed[ops[j].speed][frame%3]; i++) {
					if (!mazeCollision(ops[j].dir.cur, ops[j].pos.x, ops[j].pos.y, ops[j].center))
					if (ops[j].dir.cur == 0 || ops[j].dir.cur == 3) {
						ops[j].center--;
						if (ops[j].center < -12) {
							if (ops[j].dir.cur == 0) ops[j].pos.x--;
							else ops[j].pos.y--;
							ops[j].center = 11;
						};
					}else {
						ops[j].center++;
						if (ops[j].center >= 12) {
							if (ops[j].dir.cur == 2) ops[j].pos.x++;
							else ops[j].pos.y++;
							ops[j].center = -12;
						};
					};
					ops[j].pos.sy = (ops[j].pos.y*24 + (ops[j].dir.cur % 2 == 1 ? ops[j].center : 0));
					if (ops[j].center == 0) {
						let descision = [
							{dir:(ops[j].dir.cur+1 > 3 ? 0 : ops[j].dir.cur+1), col:!mazeCollision(ops[j].dir.cur+1, ops[j].pos.x, ops[j].pos.y, 0)},
							{dir:(ops[j].dir.cur), col:!mazeCollision(ops[j].dir.cur, ops[j].pos.x, ops[j].pos.y, 0)},
							{dir:(ops[j].dir.cur-1 < 0 ? 3 : ops[j].dir.cur-1), col:!mazeCollision(ops[j].dir.cur-1, ops[j].pos.x, ops[j].pos.y, 0)},
						];
						let chosen = -1;
						do {
							let thought = Math.floor(Math.random()*3);
							if (descision[thought].col) chosen = descision[thought].dir;
						}while(chosen == -1);
						ops[j].dir.cur = chosen;
						if (Math.floor(Math.random()*5)==0) ops[j].jump.b = true;/*Whimsy*/
					};
				};
				if (ops[j].jump.b) {
					if (ops[j].jump.a) {
						if (ops[j].jump.t > (ops[j].jump.h/7)*6) ops[j].jump.t++;
						else if (ops[j].jump.t > (ops[j].jump.h/7)*4) ops[j].jump.t+=2;
						else ops[j].jump.t+=3;
						if (ops[j].jump.t >= ops[j].jump.h) {
							ops[j].jump.t = ops[j].jump.h;
							ops[j].jump.a = false;
						};
					}else {
						if (ops[j].jump.t > (ops[j].jump.h/7)*6) ops[j].jump.t--;
						else if (ops[j].jump.t > (ops[j].jump.h/7)*4) ops[j].jump.t-=2;
						else ops[j].jump.t-=3;
						if (ops[j].jump.t <= 0) {
							ops[j].jump.t = 0;
							ops[j].jump.b = false;
							ops[j].jump.a = true;
						};
					};
					if (ops[j].jump.t == 0 && tileType(MAZE_DATA[0].data[ops[j].pos.y].charAt(ops[j].pos.x)) == "floor") ops[j].jump.a = true;
				};
				if (ops[j].jump.t == 0 && tileType(MAZE_DATA[0].data[ops[j].pos.y].charAt(ops[j].pos.x)) == "air") {
					ops[j].animation.s = "fall";
					break;
				};
			};break;
			case "fall":{
				for (let i = 0; i < speed[ops[j].speed][frame%3]; i++) {
					if (ops[j].dir.cur == 0 || ops[j].dir.cur == 3) {
						ops[j].center--;
						if (ops[j].center < -12) {
							if (ops[j].dir.cur == 0) ops[j].pos.x--;
							else ops[j].pos.y--;
							ops[j].center = 11;
						};
					}else {
						ops[j].center++;
						if (ops[j].center >= 12) {
							if (ops[j].dir.cur == 2) ops[j].pos.x++;
							else ops[j].pos.y++;
							ops[j].center = -12;
						};
					};
					if (ops[j].jump.a) {
						if (ops[j].jump.t > -15) ops[j].jump.t--;
						else if (ops[j].jump.t > -30) ops[j].jump.t-=2;
						else ops[j].jump.t-=3;
					}else {
						ops[j].jump.t-=3;
					};
					if (ops[j].jump.t < -500) {
						ops[j] = new EnemyMazeAI();
					};
				};
			};break;
		};
	};
	switch (bug.animation.s) {
		case "normal":{
			for (let i = 0; i < speed[bug.speed][frame%3]; i++) {
				if (bug.center == 0) bug.dir.cur = bug.dir.set;
				if (!mazeCollision(bug.dir.cur, bug.pos.x, bug.pos.y, bug.center))
				if (bug.dir.cur == 0 || bug.dir.cur == 3) {
					bug.center--;
					if (bug.center < -12) {
						if (bug.dir.cur == 0) bug.pos.x--;
						else bug.pos.y--;
						bug.center = 11;
					};
				}else {
					bug.center++;
					if (bug.center >= 12) {
						if (bug.dir.cur == 2) bug.pos.x++;
						else bug.pos.y++;
						bug.center = -12;
					};
				};
			};
			bug.pos.sy = (bug.pos.y*24 + (bug.dir.cur % 2 == 1 ? bug.center : 0));
			if (bug.jump.b) {
				if (bug.jump.a) {
					if (bug.jump.t > (bug.jump.h/7)*6) bug.jump.t++;
					else if (bug.jump.t > (bug.jump.h/7)*4) bug.jump.t+=2;
					else bug.jump.t+=3;
					if (bug.jump.t >= bug.jump.h) {
						bug.jump.t = bug.jump.h;
						bug.jump.a = false;
					};
				}else {
					if (bug.jump.t > (bug.jump.h/7)*6) bug.jump.t--;
					else if (bug.jump.t > (bug.jump.h/7)*4) bug.jump.t-=2;
					else bug.jump.t-=3;
					if (bug.jump.t <= 0) {
						bug.jump.t = 0;
						bug.jump.b = false;
					};
				};
				if (bug.jump.t == 0 && tileType(MAZE_DATA[0].data[bug.pos.y].charAt(bug.pos.x)) == "floor") bug.jump.a = true;
			};
			if (bug.jump.t == 0 && tileType(MAZE_DATA[0].data[bug.pos.y].charAt(bug.pos.x)) == "air") {
				bug.animation.s = "fall";
				break;
			};
		};break;
		case "fall":{
			for (let i = 0; i < speed[bug.speed][frame%3]; i++) {
				if (bug.dir.cur == 0 || bug.dir.cur == 3) {
					bug.center--;
					if (bug.center < -12) {
						if (bug.dir.cur == 0) bug.pos.x--;
						else bug.pos.y--;
						bug.center = 11;
					};
				}else {
					bug.center++;
					if (bug.center >= 12) {
						if (bug.dir.cur == 2) bug.pos.x++;
						else bug.pos.y++;
						bug.center = -12;
					};
				};
				if (bug.jump.a) {
					if (bug.jump.t > -15) bug.jump.t--;
					else if (bug.jump.t > -30) bug.jump.t-=2;
					else bug.jump.t-=3;
				}else {
					bug.jump.t-=3;
				};
			};
		};break;
	};
	if (inputDelay > 0) inputDelay--;
	else for (let i = 0; i < inputArray.length; i++)
	switch (inputArray[i]) {
		case controller._up:{
			if (bug.animation.s == "normal" && bug.dir.cur == 1) {
				bug.dir.set=3;
				bug.dir.cur=3;
			}else bug.dir.set=3;
		};break;
		case controller._down:{
			if (bug.animation.s == "normal" && bug.dir.cur == 3) {
				bug.dir.set=1;
				bug.dir.cur=1;
			}else bug.dir.set=1;
		};break;
		case controller._left:{
			if (bug.animation.s == "normal" && bug.dir.cur == 2) {
				bug.dir.set=0;
				bug.dir.cur=0;
			}else bug.dir.set=0;
		};break;
		case controller._right:{
			if (bug.animation.s == "normal" && bug.dir.cur == 0) {
				bug.dir.set=2;
				bug.dir.cur=2;
			}else bug.dir.set=2;
		};break;
		case controller._1:{
			if (bug.animation.s == "normal" && !bug.jump.b) {
				bug.jump.b = true;
				bug.jump.a = true;
			};
		};break;
	};
};
function mazeCollision(cur, x, y, center) {
	if (cur < 0) cur = 3;
	if (cur > 3) cur = 0;
	if (cur == 0 && tileType(MAZE_DATA[0].data[y].charAt(x-1)) == "wall" && center <= 0) return true;
	if (cur == 1 && tileType(MAZE_DATA[0].data[y+1].charAt(x)) == "wall" && center >= 0) return true;
	if (cur == 2 && tileType(MAZE_DATA[0].data[y].charAt(x+1)) == "wall" && center >= 0) return true;
	if (cur == 3 && tileType(MAZE_DATA[0].data[y-1].charAt(x)) == "wall" && center <= 0) return true;
	 
    return false;
};
function tileType(tile) {
	switch (tile) {
		case"x":return"wall";
		case" ":
		case"1":
		case"2":
		case"3":return"air";
		case"█":
		case"/":
		case"o":return"floor";
	};
};
function tileID(tile) {
	switch (tile) {
		case"x":return [0,1];
		case"█":return [1,0];
		case" ":
		case"1":
		case"2":
		case"3":return [2,0];
		case"o":return [3,0];
		case"/":return [4,0];
	};
};

/* ░▒▓█*/
const MAZE_DATA = [
    {
        data:[
            "xxxxxxxxxxxxxxx",
            "x█████████████x",
            "x█x█x█x█x█x█x█x",
            "x█████████████x",
            "x█x█x█x█x█x█x█x",
            "x█████████████x",
            "x█x█x█x█x█x█x█x",
            "x█████████████x",
			"xxxxxxxxxxxxx█x",
			"      x███████x",
			"      x█xx xx█x",
			"      x███████x",
			"      xxxxxxxxx",
        ],
    },
];