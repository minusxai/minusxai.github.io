// The walkthrough illustrates local actions without running commands or changing grants.
const byId = (id) => document.getElementById(id);
const menu = byId("menu");
function showMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  byId("links").classList.toggle("open", open);
}
menu.onclick = () => showMenu(menu.getAttribute("aria-expanded") !== "true");
byId("links").onclick = () => showMenu(false);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") showMenu(false);
});

const steps = [
  {
    title: byId("story-title").textContent, text: byId("story-text").textContent,
    command: "aslan init", label: "Finds", local: "Your computer",
  },
  {
    title: "Choose a website",
    text: "With aslan --demo running in another terminal, pair its local website. Aslan reads its list of tools and asks which providers and models to share.",
    command: "aslan add http://127.0.0.1:4310", label: "Discover tools", local: "Aslan CLI", remote: "Playground",
  },
  {
    title: "Check the pairing code",
    text: "Enter the six characters from your terminal on the site’s pairing page. Check the site, account and permissions in the terminal before confirming.",
    action: "Approve and confirm", label: "Enter code", local: "Terminal", remote: "Pairing page",
  },
  {
    title: "Start the local bridge",
    text: "Your computer opens the connection to the website and proves its identity with a signed challenge. The local control panel lets you pause or revoke access.",
    command: "aslan --web", label: "Connect out", local: "Local bridge", remote: "Playground",
  },
  {
    title: "Ask for a change",
    text: "Ask the playground to switch to a forest theme. Your agent requests the page_set_theme tool. Aslan checks permission before the website applies the change.",
    action: "Restart walkthrough", label: "Tool call", local: "Your agent", remote: "Forest theme",
  },
];
let current = 0;
const buttons = document.querySelectorAll(".steps button");
const diagram = byId("diagram");
function selectStep(index) {
  current = index;
  const step = steps[index];
  buttons.forEach((button, i) => {
    if (i === index) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  byId("story-title").textContent = step.title;
  byId("story-text").textContent = step.text;
  const action = byId("action");
  if (step.command) {
    const command = document.createElement("code");
    command.textContent = step.command;
    action.replaceChildren("You run ", command);
  } else {
    action.textContent = step.action;
  }
  byId("agents").hidden = index !== 0;
  byId("remote").hidden = index === 0;
  byId("local-label").textContent = step.local;
  byId("remote-label").textContent = step.remote ?? "";
  byId("code-sample").hidden = index !== 2;
  byId("remote").querySelector("svg").toggleAttribute("hidden", index === 2);
  byId("remote").classList.toggle("forest", index === 4);
  byId("edge-label").textContent = step.label;
  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (diagram.getBoundingClientRect().bottom > window.innerHeight && index !== 0) {
    diagram.scrollIntoView({ block: "nearest", behavior: motion ? "smooth" : "instant" });
  }
  if (motion) {
    diagram.animate([{ opacity: 0.3, transform: "scale(.96)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: 290, easing: "ease-out" });
  }
}
buttons.forEach((button, i) => button.onclick = () => selectStep(i));
byId("next").onclick = () => selectStep((current + 1) % steps.length);
selectStep(0);

function bindSwitch(section, onChange) {
  const choices = document.querySelectorAll(`#${section} .switch button`);
  choices.forEach((button, index) => {
    button.onclick = () => {
      choices.forEach((choice) => choice.setAttribute("aria-pressed", String(choice === button)));
      onChange(index === 1);
    };
  });
}
const safeTitle = byId("tier-title").textContent;
const safeText = [...byId("tier-text").childNodes];
bindSwitch("permissions", (full) => {
  byId("host").classList.toggle("deny", !full);
  byId("tier-title").textContent = full ? "Local tools and workspace access" : safeTitle;
  const tier = document.createElement("code");
  tier.textContent = "controls_host";
  if (full) byId("tier-text").replaceChildren("Explicitly choosing a ", tier,
    " provider lets a site ask the agent to use its local tools. This can include editing files or running commands. Only grant it to a site you trust.");
  else byId("tier-text").replaceChildren(...safeText);
});
bindSwitch("quick-start", (developer) => {
  byId("users").hidden = developer;
  byId("developers").hidden = !developer;
});
