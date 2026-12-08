const root = document.getElementById("root");
document.getElementById("year").textContent = new Date().getFullYear();

async function loadCopy() {
  try {
    const res = await fetch("copy.md");
    if (!res.ok) throw new Error(res.status);
    const md = await res.text();

    root.innerHTML = marked.parse(md);

    // parágrafo que contém só um link vira botão CTA
    root.querySelectorAll("p").forEach((p) => {
      const a = p.querySelector("a");
      if (a && p.textContent.trim() === a.textContent.trim())
        p.classList.add("cta");
    });

    // links externos abrem em nova aba
    root.querySelectorAll('a[href^="http"]').forEach((a) => {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  } catch (err) {
    root.innerHTML =
      '<p class="loading">Não foi possível carregar o conteúdo. Se abriu o arquivo direto (file://), rode um servidor local.</p>';
    console.error(err);
  }
}

loadCopy();
