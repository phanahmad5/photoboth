const video = document.getElementById("video");
const canvas = document.getElementById("resultCanvas");
const ctx = canvas.getContext("2d");
const countdownEl = document.getElementById("countdown");
const flash = document.getElementById("flash");

let shots = [];
const shutterSound = new Audio("shutter.mp3");

/* AKTIFKAN KAMERA */
navigator.mediaDevices.getUserMedia({ video: true })
.then(stream => video.srcObject = stream)
.catch(() => alert("Kamera tidak diizinkan!"));


/* SESSION FOTO */
async function startSession(){
    shots = [];

    for(let i=0;i<4;i++){
        await countdown(3);
        captureShot();
        await delay(600);
    }

    renderPhotostrip();
}


/* COUNTDOWN */
function countdown(sec){
    return new Promise(resolve=>{
        let s = sec;
        countdownEl.innerText = s;

        const interval = setInterval(()=>{
            s--;
            countdownEl.innerText = s;

            if(s<=0){
                clearInterval(interval);
                countdownEl.innerText = "📸";
                setTimeout(()=>{
                    countdownEl.innerText="";
                    resolve();
                },300);
            }
        },1000);
    });
}


/* AMBIL FOTO */
function captureShot(){

    flash.classList.add("flash-active");
    setTimeout(()=>flash.classList.remove("flash-active"),400);

    shutterSound.currentTime = 0;
    shutterSound.play();

    const temp = document.createElement("canvas");
    temp.width = video.videoWidth;
    temp.height = video.videoHeight;

    temp.getContext("2d").drawImage(video,0,0);
    shots.push(temp);
}


/* AUTO CROP (biar tidak gepeng) */
function drawImageCover(ctx,img,x,y,w,h){
    const imgRatio = img.width/img.height;
    const frameRatio = w/h;

    let sx,sy,sw,sh;

    if(imgRatio>frameRatio){
        sh = img.height;
        sw = sh*frameRatio;
        sx = (img.width-sw)/2;
        sy = 0;
    }else{
        sw = img.width;
        sh = sw/frameRatio;
        sx = 0;
        sy = (img.height-sh)/2;
    }

    ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}


/* RENDER HASIL */
function renderPhotostrip(){

    const frame = document.getElementById("frameStyle").value;

    const w = 700;
    const h = 820;
    canvas.width = w;
    canvas.height = h;

    /* BACKGROUND */
    const bgColors = {
        classic:"#ffffff",
        dark:"#1a1a1a",
        pastel:"#ffe4ec",
        wedding:"#fdfaf6",
        birthday:"#fff7ed"
    };

    ctx.fillStyle = bgColors[frame];
    ctx.fillRect(0,0,w,h);

    /* STRIP AREA */
    const padding = 40;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(padding,padding,w-padding*2,h-padding*2);

    /* SHADOW */
    ctx.shadowColor="rgba(0,0,0,0.15)";
    ctx.shadowBlur=25;
    ctx.shadowOffsetY=10;

    const photoW = 260;
    const photoH = 180;
    const gap = 25;

    const startX = (w-(photoW*2+gap))/2;
    const startY = 80;

    const positions=[
        {x:startX,y:startY},
        {x:startX+photoW+gap,y:startY},
        {x:startX,y:startY+photoH+gap},
        {x:startX+photoW+gap,y:startY+photoH+gap}
    ];

    shots.forEach((shot,i)=>{
        const p = positions[i];
        if(!p) return;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(p.x,p.y,photoW,photoH,16);
        ctx.clip();

        drawImageCover(ctx,shot,p.x,p.y,photoW,photoH);
        ctx.restore();
    });

    ctx.shadowColor="transparent";

    /* TITLE */
    ctx.fillStyle = frame==="dark" ? "#fff" : "#333";
    ctx.font="bold 28px Poppins";
    ctx.textAlign="center";
    ctx.fillText("Photobooth Memories",w/2,50);

    /* DATE */
    const now = new Date().toLocaleDateString("id-ID",{
        day:"numeric",
        month:"long",
        year:"numeric"
    });

    ctx.font="16px Poppins";
    ctx.fillText(now,w/2,h-40);

    /* LOAD FRAME PNG */
if(frame === "wedding" || frame === "birthday"){

    const overlayImage = new Image();
    overlayImage.src = `frames/${frame}.png`;

    overlayImage.onload = ()=>{
        ctx.drawImage(overlayImage,0,0,w,h);
    };

    overlayImage.onerror = ()=>{
        console.error("Frame gagal dimuat:", overlayImage.src);
    };
}

}


/* DOWNLOAD */
function downloadPhoto(){
    const link=document.createElement("a");
    link.download="photobooth.png";
    link.href=canvas.toDataURL("image/png");
    link.click();
}


/* UTIL */
function delay(ms){
    return new Promise(res=>setTimeout(res,ms));
}
