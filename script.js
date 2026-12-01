(function () {
  "use strict";

  // Cada ebook = um arquivo .md dentro de pages/
  // Para adicionar um novo, basta incluir um objeto aqui.
  const EBOOKS = [
    {
      path: "pandoc",
      title: "Tutorial Markdown e Pandoc",
      desc: "Configuração, atalhos e extensões para trabalhar com mais produtividade.",
      file: "pages/tutorial-pandoc.md",
      cover: "assets/pandoc.png",
    },
    {
      path: "git",
      title: "Tutorial Git/GitHub",
      desc: "Do primeiro commit ao fluxo de trabalho com repositórios remotos.",
      file: "pages/tutorial-git.md",
      cover: "assets/git.png",
    },
    {
      path: "vscode",
      title: "Tutorial VS Code",
      desc: "Configuração, atalhos e extensões para trabalhar com mais produtividade.",
      file: "pages/tutorial-vscode.md",
      cover: "assets/vscode.png",
    },
    {
      path: "boilerplates",
      title: "Projetos e Boilerplates",
      desc: "Configuração, atalhos e extensões para trabalhar com mais produtividade.",
      file: "pages/boilerplates.md",
      cover: "assets/boilerplates.png",
    },
    {
      path: "english",
      title: "Inglês Contextual para DEVs",
      desc: "Configuração, atalhos e extensões para trabalhar com mais produtividade.",
      file: "pages/english.md",
      cover: "assets/eng.png",
    },
  ];

  const app = document.getElementById("app");
  const nav = document.getElementById("nav");
  const cache = {};

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c];
    });
  }

  function currentPath() {
    // aceita "#/git", "#git" ou vazio
    return location.hash.replace(/^#\/?/, "").replace(/\/$/, "");
  }

  function renderNav(active) {
    nav.innerHTML = EBOOKS.map(function (e) {
      const cls = e.path === active ? ' class="active"' : "";
      return (
        '<a href="#/' + e.path + '"' + cls + ">" + escapeHTML(e.title) + "</a>"
      );
    }).join("");
  }

  function renderHome() {
    document.title = "Ebooks";
    app.innerHTML =
      '<section class="home">' +
      "<h1>Ebooks</h1>" +
      '<p class="lead">Material técnico sobre Programação Web, JavaScript, HTML, CSS, Markdown, Git, VS Code, Python.</p>' +
      '<ul class="cards">' +
      EBOOKS.map(function (e, i) {
        const num = String(i + 1).padStart(2, "0");
        // capa em miniatura; sem imagem, usa o bloco numerado
        const thumb = e.cover
          ? '<img class="cover-img" src="' +
            e.cover +
            '" alt="" loading="lazy">'
          : '<span class="cover" aria-hidden="true">' + num + "</span>";
        return (
          '<li><a class="card" href="#/' +
          e.path +
          '">' +
          thumb +
          '<span class="card-body">' +
          "<h2>" +
          escapeHTML(e.title) +
          "</h2>" +
          "<p>" +
          escapeHTML(e.desc) +
          "</p>" +
          '<span class="more">Ler demonstração &rarr;</span>' +
          "</span>" +
          "</a></li>"
        );
      }).join("") +
      "</ul>" +
      "</section>";
  }

  function renderNotFound() {
    document.title = "Página não encontrada";
    app.innerHTML =
      '<section class="home"><h1>Página não encontrada</h1>' +
      '<p><a href="#/">Voltar ao início</a></p></section>';
  }

  function renderError(msg) {
    app.innerHTML =
      '<section class="home"><h1>Erro</h1><p>' +
      escapeHTML(msg) +
      "</p>" +
      '<p><a href="#/">Voltar ao início</a></p></section>';
  }

  function pager(index) {
    const prev = EBOOKS[index - 1];
    const next = EBOOKS[index + 1];
    let html = '<div class="pager">';
    html += prev
      ? '<a href="#/' +
        prev.path +
        '">&larr; ' +
        escapeHTML(prev.title) +
        "</a>"
      : "<span></span>";
    html += next
      ? '<a href="#/' +
        next.path +
        '">' +
        escapeHTML(next.title) +
        " &rarr;</a>"
      : "<span></span>";
    return html + "</div>";
  }

  async function loadMarkdown(file) {
    if (cache[file] !== undefined) return cache[file];
    const res = await fetch(file);
    if (!res.ok)
      throw new Error(
        "Não foi possível carregar " + file + " (" + res.status + ").",
      );
    cache[file] = await res.text();
    return cache[file];
  }

  async function renderEbook(index) {
    const ebook = EBOOKS[index];
    document.title = ebook.title;
    app.innerHTML = '<p class="loading">Carregando...</p>';

    try {
      const md = await loadMarkdown(ebook.file);
      // evita race condition se o usuário trocou de rota durante o fetch
      if (currentPath() !== ebook.path) return;

      if (!md.trim()) {
        app.innerHTML =
          '<article class="ebook"><p>Este ebook ainda está vazio.</p></article>' +
          pager(index);
        return;
      }
      app.innerHTML =
        '<article class="ebook">' +
        marked.parse(md) +
        "</article>" +
        pager(index);
    } catch (err) {
      renderError(
        err.message +
          " Se abriu o arquivo direto (file://), use um servidor local.",
      );
    }
  }

  function router() {
    const path = currentPath();
    renderNav(path);

    if (path === "") {
      renderHome();
    } else {
      const index = EBOOKS.findIndex(function (e) {
        return e.path === path;
      });
      if (index === -1) renderNotFound();
      else renderEbook(index);
    }

    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  window.addEventListener("hashchange", router);
  window.addEventListener("DOMContentLoaded", router);
})();
