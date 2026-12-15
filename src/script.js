"use strict";
const $ = selector => document.querySelector(selector);
const form=$("#generatorForm"),output=$("#output"),outputHint=$("#outputHint"),copyAll=$("#copyAllButton"),clear=$("#clearButton");
const BASE={uppercase:"ABCDEFGHIJKLMNOPQRSTUVWXYZ",lowercase:"abcdefghijklmnopqrstuvwxyz",numbers:"0123456789"};
let passwords = [];
let feedbackTimer;

const about = document.querySelector(".about");
const opener = document.querySelector(".about-open");
opener.onclick = () => about.showModal();
about.oncancel = event => event.preventDefault();
about.querySelector(".about-close").onclick = () => about.close();
about.onclose = () => opener.focus();

const options = [...form.querySelectorAll("[data-option]")];
const symbols = $("#symbolSet");
const excludeAmbiguous = $("#excludeAmbiguous");

function activeSets() {
  const selected = options.filter(button => button.ariaPressed === "true");
  const sets = selected.map(button => BASE[button.dataset.option] ?? symbols.value);
  return usableSets(sets, excludeAmbiguous.checked);
}

function updatePool() {
  const size = new Set(activeSets().flat()).size;
  const hint = $("#poolHint");
  hint.classList.toggle("error", !size);
  hint.textContent = size ? size + " character pool" : "No characters selected";
}

for (const button of options) {
  button.onclick = () => {
    const enabled = button.ariaPressed !== "true";
    button.ariaPressed = String(enabled);
    button.classList.toggle("active", enabled);
    if (button.dataset.option === "symbols") {
      button.ariaExpanded = String(enabled);
      symbols.disabled = symbols.hidden = !enabled;
    }
    updatePool();
  };
}
excludeAmbiguous.onchange = symbols.oninput = updatePool;
updatePool();

/* Output */
function outputStatus(text, error = false) {
  clearTimeout(feedbackTimer);
  outputHint.classList.toggle("error", error);
  outputHint.textContent = text;
}
function updateHeading() {
  const count = passwords.length;
  $("#outputTitle").textContent = count === 1 ? "1 Password" : count ? count + " Passwords" : "Passwords";
  copyAll.disabled = clear.disabled = count === 0;
  outputStatus("");
}

function message(text,error=false){
  passwords=[];output.replaceChildren();
  const e=document.createElement("div");e.className=`empty${error?" error":""}`;
  if (error) e.setAttribute("role", "alert");
  e.textContent=text;output.append(e);
  updateHeading();
}
function render(){
  const frag=document.createDocumentFragment();
  passwords.forEach((password,i)=>{
    const item=document.createElement("button");item.type="button";item.className="item";item.setAttribute("aria-label",`Copy password ${i+1}`);
    const text=document.createElement("span");text.className="password";text.textContent=password;
    const status=document.createElement("span");status.className="copied-label";status.textContent="Copied";
    item.append(text,status);frag.append(item);
  });
  output.replaceChildren(frag);
  updateHeading();
}

/* Generate */
form.addEventListener("submit",e=>{
  e.preventDefault();
  const prefix=$("#prefix").value,length=Number($("#length").value),quantity=Number($("#quantity").value),sets=activeSets();

  if(!sets.length)return message("Select at least one usable character type.",true);
  if(!Number.isInteger(length)||length<4||length>128)return message("Length must be a whole number from 4 to 128.",true);
  if(!Number.isInteger(quantity)||quantity<1||quantity>100)return message("Quantity must be a whole number from 1 to 100.",true);
  if(loneSurrogate.test(prefix))return message("The prefix contains an incomplete Unicode character.",true);
  const remaining=length-[...prefix].length;
  if(remaining<=0)return message("Prefix must be shorter than the password length.",true);
  if(remaining<sets.length)return message("Increase the length or enable fewer character types.",true);

  const pool=[...new Set(sets.flat())];
  passwords=Array.from({length:quantity},()=>buildPassword(prefix,remaining,sets,pool));
  render();
});

/* Clipboard */
async function copy(text, item) {
  const batch = passwords;
  try {
    await navigator.clipboard.writeText(text);
    if (passwords !== batch) return;
    item?.classList.add("copied");
    if (item) setTimeout(() => item.classList.remove("copied"), 800);
    outputStatus(item ? "" : "All passwords copied");
  } catch {
    if (passwords !== batch) return;
    outputStatus("Clipboard access blocked", true);
  }
  feedbackTimer = setTimeout(() => outputStatus(""), 2000);
}
output.onclick = event => {
  const item = event.target.closest(".item");
  if (item) copy(item.querySelector(".password").textContent, item);
};
copyAll.onclick = () => {
  if (passwords.length) copy(passwords.join("\n"));
};
clear.onclick=()=>message("Generated passwords will appear here.");
