const CONFIG = {
  dataUrl: "ebooks.json",
  formatLabel: "ZIP(Arquivos PDF, MD e imagens/ilustrações PNG)",
  homeTitle: "EBOOKS",
  homeLead:
    "Material técnico sobre Programação Web, Markdown, Git, VSCode, HTML, CSS, JavaScript e Python.",
};

const app = document.getElementById("app");
let products = [];

/* Utilitários */

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of [].concat(children)) {
    if (child) node.append(child);
  }
  return node;
}

function buildCover(product) {
  const wrap = el("div", { class: "cover" });
  const img = el("img", {
    src: product.image,
    alt: `Capa do ebook ${product.title}`,
    loading: "lazy",
  });
  img.addEventListener("error", () => {
    wrap.replaceChildren(
      el("div", {
        class: "cover-fallback",
        role: "img",
        "aria-label": `Capa do ebook ${product.title}`,
        text: product.title,
      }),
    );
  });
  wrap.append(img);
  return wrap;
}

function setTitle(title) {
  document.title = title ? `${title} | Ebooks` : "Liberstack eBooks";
}

function render(view) {
  app.replaceChildren(view);
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

/* Páginas */

function homeView() {
  setTitle("");

  const hero = el("section", { class: "hero" }, [
    el("h1", { text: CONFIG.homeTitle }),
    el("p", { text: CONFIG.homeLead }),
  ]);

  const list = el("ul", { class: "grid" });
  for (const product of products) {
    const card = el("a", { class: "card", href: `#/ebook/${product.id}` }, [
      buildCover(product),
      el("h2", { text: product.title }),
      product.preco && el("p", { class: "price", text: product.preco }),
    ]);
    list.append(el("li", {}, card));
  }

  return el("div", {}, [hero, list]);
}

function ebookView(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return notFoundView();

  setTitle(product.title);

  const facts = el("ul", { class: "facts" }, [
    el("li", {}, ["Formato", el("span", { text: CONFIG.formatLabel })]),
    product.preco &&
      el("li", { class: "facts-price" }, [
        "Preço",
        el("span", { text: product.preco }),
      ]),
    el("li", {}, [
      "Leitura",
      el("span", { text: "PCDesktop, Celular ou qualquer dispositivo" }),
    ]),
  ]);

  const contact = el("a", {
    class: "btn",
    href: "https://t.me/liberstack",
    target: "_blank",
    rel: "noopener noreferrer",
    text: "💬 Comprar",
  });

  return el("div", {}, [
    el("a", { class: "back", href: "#/", text: "Voltar ao catálogo" }),
    el("article", { class: "detail" }, [
      buildCover(product),
      el("div", {}, [
        el("h1", { text: product.title }),
        el("p", { text: product.description }),
        facts,
        contact,
      ]),
    ]),
  ]);
}

function notFoundView() {
  setTitle("Ebook não encontrado");
  return el("section", { class: "state" }, [
    el("h1", { text: "Ebook não encontrado" }),
    el("p", { text: "O endereço não corresponde a nenhum ebook do catálogo." }),
    el("a", { class: "btn", href: "#/", text: "Ver catálogo" }),
  ]);
}

function errorView() {
  setTitle("Erro ao carregar");
  return el("section", { class: "state" }, [
    el("h1", { text: "Não foi possível carregar o catálogo" }),
    el("p", { text: "Verifique sua conexão e recarregue a página." }),
    el("button", { class: "btn", type: "button", text: "Recarregar" }),
  ]);
}

/* Router */

function route() {
  const [, section, id] = location.hash.split("/");
  if (section === "ebook" && id) render(ebookView(decodeURIComponent(id)));
  else render(homeView());
}

async function init() {
  try {
    const response = await fetch(CONFIG.dataUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    products = (data.products || []).filter((p) => p.format === "zip");
    window.addEventListener("hashchange", route);
    route();
  } catch (error) {
    console.error(error);
    const view = errorView();
    view
      .querySelector("button")
      .addEventListener("click", () => location.reload());
    render(view);
  }
}

init();
