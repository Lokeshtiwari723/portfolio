const $ = (id) => document.getElementById(id);

// Mobile menu
const setMenu = (open) => {
  $("menu").classList.toggle("open", open);
  $("menuBtn").setAttribute("aria-expanded", open);
};
$("menuBtn").onclick = () => setMenu(!$("menu").classList.contains("open"));
$("menu").onclick = (e) => { if (e.target.tagName === "A") setMenu(false); };

// Live India time
const tick = () => {
  $("clock").textContent = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
};
tick();
setInterval(tick, 30000);

// Scrolling strip: repeat the text so the loop has no gap
$("ticker").textContent = $("ticker").textContent.repeat(4);

// Stack tabs
const stack = {
  "AI & data": ["Python", "TensorFlow", "Whisper", "Ollama (Llama 3.2)", "NumPy", "Pandas"],
  Backend: ["Django", "FastAPI", "Express.js", "MySQL", "Supabase"],
  Frontend: ["React.js", "JavaScript", "HTML", "CSS"],
  Tools: ["C++", "GitHub", "VS Code"],
};
const show = (name) => {
  $("tools").innerHTML = stack[name].map((t) => `<li>${t}</li>`).join("");
  [...$("tabs").children].forEach((b) => b.classList.toggle("on", b.textContent === name));
};
Object.keys(stack).forEach((name) => {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => show(name);
  $("tabs").appendChild(b);
});
show("AI & data");

// Copy email
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText("kltiwari7675@gmail.com");
    $("copy").textContent = "Copied";
  } catch {
    $("copy").textContent = "Copy failed";
  }
};

// Contact form -> backend
$("form").onsubmit = async (e) => {
  e.preventDefault();
  const form = e.target;
  $("note").textContent = "Sending…";
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!res.ok) throw new Error();
    form.reset();
    $("note").textContent = "Message sent. Thank you!";
  } catch {
    $("note").textContent = "Message not sent. Please email me directly.";
  }
};

// Count-up numbers: start at 0, stop at the real value
const statEls = document.querySelectorAll(".stats b");
statEls.forEach((el) => {
  el.dataset.end = el.textContent.trim();
  const label = el.nextElementSibling ? el.nextElementSibling.textContent : "";
  el.dataset.start = /graduation/i.test(label) ? "2023" : "0";
  el.textContent = el.dataset.start;
});
const runCount = (el) => {
  const end = parseFloat(el.dataset.end);
  const start = parseFloat(el.dataset.start);
  const decimals = (el.dataset.end.split(".")[1] || "").length;
  let t0;
  const step = (t) => {
    t0 = t0 || t;
    const p = Math.min((t - t0) / 2000, 1);
    el.textContent = (start + (end - start) * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = el.dataset.end;
  };
  requestAnimationFrame(step);
};
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      runCount(e.target);
    });
  }, { threshold: 0.2 });
  statEls.forEach((el) => io.observe(el));
} else {
  statEls.forEach(runCount);
}
