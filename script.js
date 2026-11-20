// show initials until a photo is loaded, or when the file is missing
function updatePhoto(photo) {
  const initials = photo.parentElement.querySelector(".person-initials");
  const loaded = photo.complete && photo.naturalWidth > 0;

  photo.classList.toggle("is-loaded", loaded);

  if (initials) {
    initials.hidden = loaded;
  }
}

document.querySelectorAll(".person-photo").forEach((photo) => {
  photo.addEventListener("load", () => updatePhoto(photo));
  photo.addEventListener("error", () => updatePhoto(photo));
  updatePhoto(photo);
});

// Only show meeting notes whose PDF has already been uploaded.
async function loadMeetingNotes() {
  const list = document.querySelector(".meeting-list");
  if (!list) return;

  const titles = [
    "Prvé", "Druhé", "Tretie", "Štvrté", "Piate", "Šieste",
    "Siedme", "Ôsme", "Deviate", "Desiate", "Jedenáste", "Dvanáste"
  ];

  const rows = await Promise.all(titles.map(async (title, index) => {
    const number = String(index + 1).padStart(2, "0");
    const href = `zapisnice/zapisnica_${number}.pdf`;

    try {
      const response = await fetch(href, { method: "HEAD", cache: "no-cache" });
      // Some hosts return an HTML fallback even when a file is missing.
      if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
        return null;
      }
    } catch {
      return null;
    }

    const row = document.createElement("li");
    row.className = "meeting-row";
    row.value = index + 1;

    const label = document.createElement("span");
    label.className = "meeting-number";
    label.setAttribute("aria-hidden", "true");
    label.textContent = number;

    const heading = document.createElement("p");
    heading.className = "meeting-title";
    heading.textContent = `${title} stretnutie`;

    const link = document.createElement("a");
    link.className = "meeting-download";
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `Otvoriť zápisnicu zo stretnutia č. ${index + 1} vo formáte PDF`);

    const format = document.createElement("span");
    format.className = "meeting-format";
    format.textContent = "PDF";
    link.append(format);
    row.append(label, heading, link);
    return row;
  }));

  list.replaceChildren(...rows.filter(Boolean));
}

loadMeetingNotes();
