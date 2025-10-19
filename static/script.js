const canvas = document.getElementById("weatherCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];

function createParticles(type) {
    particles = [];
    let count = type === "rainy" ? 120 : type === "snowy" ? 80 : 0;
    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: type === "snowy" ? Math.random() * 3 + 2 : 2,
            speed: type === "snowy" ? Math.random() * 1 + 0.5 : Math.random() * 4 + 4
        });
    }
}

function animate(type) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = type === "snowy" ? "#fff" : "#00f2fe";
    particles.forEach(p => {
        ctx.beginPath();
        if(type==="snowy") ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        else ctx.fillRect(p.x,p.y,2,10);
        ctx.fill();
        p.y += p.speed;
        if (p.y > canvas.height) p.y = 0;
    });
    requestAnimationFrame(()=>animate(type));
}

document.getElementById("weatherForm").addEventListener("submit", async e => {
    e.preventDefault();
    const city = document.getElementById("city").value.trim();
    const resultDiv = document.getElementById("result");
    resultDiv.innerHTML = "<p>Loading...</p>";
    resultDiv.className = "weather-card";

    try {
        const response = await fetch("/weather", {
            method: "POST",
            body: new URLSearchParams({ city }),
            headers: { "Content-Type": "application/x-www-form-urlencoded" }
        });
        const data = await response.json();
        if (data.error) { resultDiv.innerHTML = `<p>❌ ${data.error}</p>`; particles = []; return; }

        const code = data.icon;
        if(code.includes("01")) document.body.style.background = "linear-gradient(to top,#fceabb,#f8b500)";
        else if(code.includes("02")||code.includes("03")||code.includes("04")) document.body.style.background = "linear-gradient(to top,#83a4d4,#b6fbff)";
        else if(code.includes("09")||code.includes("10")) { document.body.style.background = "linear-gradient(to top,#4e54c8,#8f94fb)"; createParticles("rainy"); animate("rainy"); }
        else if(code.includes("13")) { document.body.style.background = "linear-gradient(to top,#83a4d4,#b6fbff)"; createParticles("snowy"); animate("snowy"); }
        else document.body.style.background = "linear-gradient(to top,#1c1c3c,#4b4b6a)";

        resultDiv.innerHTML = `
            <h2>${data.city}</h2>
            <img src="https://openweathermap.org/img/wn/${data.icon}@2x.png" alt="${data.description}">
            <p>🌡 Temperature: ${data.temp} °C</p>
            <p>☁️ ${data.description}</p>
        `;
    } catch(err) {
        resultDiv.innerHTML = `<p>❌ Unable to fetch weather</p>`;
        console.error(err);
    }
});
