// Metatags
const meta = document.createElement("meta")
meta.name = "viewport"
meta.content = "width=device-width, initial-scale=1"
document.head.appendChild(meta)

// Deprecated; every file now has its own css link to evade FOUC
/* // CSS
const link = document.createElement("link")
link.rel = "stylesheet"
link.href = "../../assets/style.css"
document.head.appendChild(link) */

// Characters CSS
const characters = document.createElement("link")
characters.rel = "stylesheet"
characters.href = "../../assets/characters.css"
document.head.appendChild(characters)

// Title
const title = document.createElement("title")
title.innerHTML = "THEM"
document.head.appendChild(title)

// Favicon
const favicon = document.createElement("link")
favicon.rel = "shortcut icon"
favicon.href = "../../assets/logo.png"
favicon.type = "image/x-icon"
document.head.appendChild(favicon)

// Misc. element creation
const imgView = document.createElement("div")
imgView.id = "imgView"
imgView.addEventListener("click", () => {
    imgView.style.opacity = 0
    imgView.style.pointerEvents = "none"
})
const bigImg = document.createElement("img")
bigImg.id = "bigImg"
bigImg.className = "noView"
imgView.appendChild(bigImg)

const nav = document.createElement("div")
nav.id = "nav"
const backBtn = document.createElement("a")
backBtn.id = "backBtn"
backBtn.innerHTML = "Back"
backBtn.href = window.location.pathname
const nextBtn = document.createElement("a")
nextBtn.id = "nextBtn"
nextBtn.innerHTML = "Next"
nextBtn.href = window.location.pathname
const pageNum = document.createElement("span")

nav.appendChild(backBtn)
nav.appendChild(pageNum)
nav.appendChild(nextBtn)

// Restructures any .dialog divs to have correct element structure
function formatDialogs() {
    const dialogs = document.querySelectorAll(".dialog")
    for (let i=0; i<dialogs.length; i++) {
        const dialog = dialogs[i]
        let lines = dialog.innerHTML.split("\n")
        lines.shift()
        lines.pop()
        const buffer = document.createElement("div")
        for (let j=0; j<lines.length; j++) {
            const line = lines[j].trimStart()
            if (line == "") {
                continue
            }
            const speaker = line.substring(0, line.indexOf(":"))
            const text = line.substring(line.indexOf(":")+1, line.length).trimStart()
            
            const p = document.createElement("p")
            p.className = speaker
            p.innerHTML = text
            buffer.appendChild(p)
        }
        dialog.innerHTML = buffer.innerHTML
    }
}

window.onload = () => {
    // Removes "/index.html" from the url
    if (location.pathname.includes("/index.html")) {
        location.replace(location.pathname.replace("/index.html", "/")) // Nuh uh uh!
    }

    formatDialogs()
    checkNavActivation()

    // Adds image viewer
    document.body.appendChild(imgView)
    document.body.appendChild(nav)
    const imgs = document.querySelectorAll("img")
    for (let i=0; i < imgs.length; i++) {
        const img = imgs[i];
        if (img.className != "noView") {
            img.addEventListener("click", () => {
                imgView.style.opacity = 1
                imgView.style.pointerEvents = "all"
                bigImg.src = img.src
                bigImg.title = img.title
                bigImg.style.border = img.style.border
            })
        }
    }

    // Sets font from localStorage
    for (const sheet of document.styleSheets) {
        for (const rule of sheet.cssRules) {
            if (rule.selectorText === "*") {
                if (localStorage.getItem("font") == null) {
                    localStorage.setItem("font", "Default")
                }
                const font = localStorage.getItem("font")
                if (font != "Default" && font != null) {
                    rule.style.setProperty("font-family", font, "important")
                }
                if (["Evil", "Rage", "NonDominant", "Beech"].includes(font)) {
                    rule.style.setProperty("font-size", "xx-large")
                }
                if (["NonDominant"].includes(font)) {
                    rule.style.setProperty("font-weight", "bold")
                }
            }
        }
    }
}

let currentPage
let nextPage
let prevPage
let beginUrl = ""
let nextExists = false
let prevExists = false

async function checkPages() {
    let urlParts = window.location.pathname.split("/")
    urlParts.shift()
    urlParts.pop()
    currentPage = Number(urlParts[urlParts.length-1])
    nextPage = currentPage + 1
    prevPage = currentPage - 1
    
    nextBtn.style.visibility = "hidden"
    backBtn.style.visibility = "hidden"
    
    for (let i=0; i<urlParts.length-1; i++) {
        beginUrl += "/"+ urlParts[i]
    }
    beginUrl += "/"
    
    pageNum.innerHTML = currentPage
    let response = await fetch(beginUrl + nextPage)
    if (response.ok) {
        nextExists = true
        nextBtn.style.visibility = "visible"
        nextBtn.href = beginUrl + nextPage
    }
    response = await fetch(beginUrl + prevPage)
    if (response.ok) {
        prevExists = true
        backBtn.style.visibility = "visible"
        backBtn.href = beginUrl + prevPage
    }
}
checkPages()

// Handles left/right arrow keys going to previous/next page
document.onkeydown = function(e) {
    if (e.key == "ArrowRight" && nextExists) {
        window.location.href = beginUrl + nextPage
    } else if (e.key == "ArrowLeft" && prevExists) {
        window.location.href = beginUrl + prevPage
    } 
}

// Checks when the user reaches the bottom of the page
function checkNavActivation() {
    if (document.body.scrollHeight - window.scrollY - window.innerHeight < 100) {
        nav.className = "active"
    } else {
        nav.className = ""
    }
}
window.addEventListener("scroll", function(e) {
    checkNavActivation()
});