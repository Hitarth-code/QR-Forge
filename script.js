
const tabs        = document.querySelectorAll(".tab");
const panels      = document.querySelectorAll(".field-group");
const form        = document.getElementById("qrForm");
const sizeRange   = document.getElementById("sizeRange");
const sizeValue   = document.getElementById("sizeValue");
const qrcodeBox   = document.getElementById("qrcode");
const resultBox   = document.getElementById("result");
const errorMsg    = document.getElementById("errorMsg");
const downloadBtn = document.getElementById("downloadBtn");
const resetBtn    = document.getElementById("resetBtn");

let currentMode = "url";
let currentQR   = null;


tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    currentMode = tab.dataset.mode;
    panels.forEach(p => { p.hidden = p.dataset.panel !== currentMode; });
    hideError();
  });
});


sizeRange.addEventListener("input", () => {
  sizeValue.textContent = `${sizeRange.value}px`;
});


function buildPayload() {
  switch (currentMode) {
    case "url": {
      let url = document.getElementById("urlInput").value.trim();
      if (!url) throw new Error("Enter a URL first.");
      // add a protocol if the user typed a bare domain
      if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(url)) {
        url = "https://" + url;
      }
      return url;
    }

    case "text": {
      const text = document.getElementById("textInput").value.trim();
      if (!text) throw new Error("Enter some text first.");
      return text;
    }

    case "wifi": {
      const ssid = document.getElementById("wifiSsid").value.trim();
      const password = document.getElementById("wifiPassword").value;
      const encryption = document.getElementById("wifiEncryption").value;
      if (!ssid) throw new Error("Enter the network name.");
      
      const esc = s => s.replace(/([\\;,:"])/g, "\\$1");
      return `WIFI:T:${encryption};S:${esc(ssid)};P:${encryption === "nopass" ? "" : esc(password)};;`;
    }

    case "contact": {
      const name = document.getElementById("contactName").value.trim();
      const phone = document.getElementById("contactPhone").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      if (!name) throw new Error("Enter a name first.");
      
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${name}`,
        phone ? `TEL:${phone}` : "",
        email ? `EMAIL:${email}` : "",
        "END:VCARD"
      ].filter(Boolean).join("\n");
    }

    default:
      throw new Error("Unknown mode.");
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  hideError();

  let payload;
  try {
    payload = buildPayload();
  } catch (err) {
    showError(err.message);
    return;
  }

  const size = parseInt(sizeRange.value, 10);


  qrcodeBox.innerHTML = "";
  void qrcodeBox.offsetWidth; 
  currentQR = new QRious({
    element: document.createElement("canvas"),
    value: payload,
    size: size,
    background: "#ffffff",
    foreground: "#12141A",
    level: "M"
  });

  qrcodeBox.appendChild(currentQR.element);
  resultBox.hidden = false;
  resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

downloadBtn.addEventListener("click", () => {
  if (!currentQR) return;
  const link = document.createElement("a");
  link.download = "qr-code.png";
  link.href = currentQR.element.toDataURL("image/png");
  link.click();
});

resetBtn.addEventListener("click", () => {
  form.reset();
  sizeValue.textContent = "250px";
  resultBox.hidden = true;
  qrcodeBox.innerHTML = "";
  hideError();
});

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
}
function hideError() {
  errorMsg.hidden = true;
  errorMsg.textContent = "";
}