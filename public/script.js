let risk = "Medium";

function setRisk(r) {
  risk = r;
}

async function simulate() {
  const input = document.getElementById("input").value;
  const context = document.getElementById("context").value;
  const outputBox = document.getElementById("output");

  outputBox.innerText = "🔄 Simulating timelines...";

  const res = await fetch("http://localhost:3001/simulate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ input, context, risk })
  });

  const data = await res.json();

  outputBox.innerText = data.output;
}