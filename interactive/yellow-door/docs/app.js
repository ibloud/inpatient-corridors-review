let story = null;
let started = false;
let bootTimer = null;
let musicIndex = 0;
const seenSceneArt = new Set();
const sceneArt = {
  'scene-art:quiet-support': {
    src: 'images/quiet-support-chairs.webp',
    alt: 'Two plum-colored chairs with room between them beside a handwritten notice, with a yellow door farther down the quiet corridor.',
    caption: 'Quiet support · original AI-assisted scene illustration. Listening is a choice.',
    width: 960, height: 540
  }
};
function appendSceneArt(tags) {
  for (const tag of tags || []) {
    const art = sceneArt[tag.trim()];
    if (!art || seenSceneArt.has(tag)) continue;
    seenSceneArt.add(tag);
    const figure = document.createElement('figure');
    figure.className = 'yellow-manga yellow-scene-art';
    const img = document.createElement('img');
    img.src = art.src; img.alt = art.alt; img.width = art.width; img.height = art.height;
    img.loading = 'lazy'; img.decoding = 'async';
    img.addEventListener('error', () => { figure.hidden = true; });
    const caption = document.createElement('figcaption'); caption.textContent = art.caption;
    figure.append(img, caption); storyContainer.appendChild(figure);
  }
}

const musicEncounters = [
  {title:"So The Story Goes...", id:"u1qtyMPokZM", photo:"1790436948050_instaPV(1).jpg",
    alt:"A performer holds a microphone beneath a bright pink neon sign; red and purple light fills the dark stage.",
    prompt:"A performer occupies the light while the room falls outside the frame. In the corridor ahead, notice who gets heard and who is left outside the conversation."},
  {title:"CTRL ALT DELETE", id:"X--PXyB1Zw0", photo:"1790436959242_instaPV(1).jpg",
    alt:"Black-and-white photograph of two people in dark clothing leaning toward each other beside a brick wall, with apartment buildings behind them.",
    prompt:"Two people lean into the same small space. In the story, approaching someone, observing from a distance and walking away lead to different encounters."},
  {title:"Truth or Dare", id:"FmaBhsRfhIw", photo:"1790436969283_instaPV(1).jpg",
    alt:"Green-tinted photograph of a shirtless person reclining on a bed beneath music and film posters, one arm behind their head and their other hand extended toward the camera.",
    prompt:"The posters tell one part of this room’s story; the person in the foreground tells us no explanation. Carry that distinction into the corridor: what can you observe, and what are you assuming?"},
  {title:"Dream Life", id:"0HhRNbZ0wRY", photo:"1790436978374_instaPV(1).jpg",
    alt:"Black-and-white photograph of people gathered around a curved railing, some standing and some seated, seen from above.",
    prompt:"A group shares a space, but each person occupies it differently. The corridor will ask whether gathering people is enough, or whether someone also needs to listen."},
  {title:"Two's On A Cigarette", id:"1WCfWxgEY8E", photo:"1790436982551_instaPV(1).jpg",
    alt:"Black-and-white photograph of a person in a dark suit standing behind a metal railing against a concrete building, beside a large dark opening.",
    prompt:"One person stands at the edge of an opening. The photograph cannot tell us why. In the story, you can ask for information before deciding what a closed space means."},
  {title:"Pink Heineken", id:"Ra8gSw7Djvo", photo:"1790436986574_instaPV(1).jpg",
    alt:"A shirtless person wearing a red face covering photographs their reflection with a phone in a mirror; a sink and toiletries sit beside them.",
    prompt:"A mirror shows a chosen view, with the phone still visible. Enter the corridor with that question: who controls the account of what happened, and what remains outside it?"}
];
const musicLinks = [
  {label:"Apple Music", url:"https://music.apple.com/us/album/sick-sick-soul-vol-1-ep/1847428336"},
  {label:"Spotify", url:"https://open.spotify.com/album/0ISO7wkMwNnepo80je1udA"},
  {label:"YouTube", url:"https://www.youtube.com/playlist?list=PLHbj3Gti2ieMLX14MIy5xvV0GPYMciUvz"}
];

const storyContainer = document.getElementById("story");
const gameContainer = document.getElementById("game");
const choicesContainer = document.getElementById("choices");
const openingArt = document.getElementById("opening-art");
const errorContainer = document.getElementById("error");
const stats = document.getElementById("stats");
const debug = new URLSearchParams(location.search).get("debug") === "1";

function focusStoryStart(target) {
  const node = target || storyContainer.firstElementChild || gameContainer;
  node.tabIndex = -1;
  node.focus({preventScroll:true});
  node.scrollIntoView({behavior:"auto", block:"start"});
}

function setStoryView(view) {
  gameContainer.dataset.view = view;
  openingArt.replaceChildren();
  openingArt.hidden = view !== "opening";
}

function fail(message) {
  errorContainer.hidden = false;
  errorContainer.textContent = message;
}

function getVariable(name) {
  if (!story) return "";
  const state = story.variablesState;
  return typeof state.$ === "function" ? state.$(name) : state[name];
}

function updateStats() {
  if (!story || !debug) return;
  stats.hidden = false;
  stats.textContent = [
    "Support: " + getVariable("Support"),
    "Resistance: " + getVariable("Resistance"),
    "Knowledge: " + getVariable("Knowledge"),
    "Trust: " + getVariable("Trust"),
    "Participation: " + getVariable("Participation"),
    "Pressure: " + getVariable("SystemPressure")
  ].join(" · ");
}

function addMusicLinks(parent) {
  const links = document.createElement("p");
  links.className = "encounter-links";
  musicLinks.forEach(function (item, index) {
    if (index) links.appendChild(document.createTextNode(" · "));
    const a = document.createElement("a");
    a.href = item.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = item.label;
    links.appendChild(a);
  });
  parent.appendChild(links);
}

function addPhotoFallback(photo) {
  photo.addEventListener("error", function () {
    if (photo.dataset.failed) return;
    photo.dataset.failed = "true";
    const message = document.createElement("p");
    message.className = "photo-fallback";
    message.textContent = "Photograph unavailable. " + photo.alt;
    photo.replaceWith(message);
  });
}

function renderOpening(shouldFocus = false) {
  setStoryView("opening");
  storyContainer.replaceChildren();
  choicesContainer.replaceChildren();
  errorContainer.hidden = true;
  const title = document.createElement("h2");
  title.textContent = "A door. A notice. Three people.";
  const note = document.createElement("p");
  note.className = "story-line";
  note.textContent = "Begin in the corridor, or explore the six optional visual encounters first. Both routes open the same independent Ink story. Neither requires a purchase, account or music playback.";
  const art = document.createElement("figure");
  art.className = "yellow-manga";
  const img = document.createElement("img");
  img.src = "images/yellow-door-threshold.webp";
  img.alt = "Violet, a Black woman in a dark Victorian gown, reaches toward the viewer beside an open doorway and musical imagery.";
  img.width = 1000; img.height = 1250; img.decoding = "async";
  const cap = document.createElement("figcaption");
  cap.textContent = "The Yellow Door · manga concept for the fictional threshold, not a literal scene from this independent pilot.";
  img.addEventListener("error", function () { art.hidden = true; });
  art.append(img, cap);
  storyContainer.append(title, note);
  openingArt.append(art);
  const play = document.createElement("button");
  play.type = "button";
  play.className = "choice choice-primary";
  play.textContent = "Enter the corridor";
  play.addEventListener("click", startInkStory);
  const photos = document.createElement("button");
  photos.type = "button";
  photos.className = "choice";
  photos.textContent = "Explore the optional photographs";
  photos.addEventListener("click", function () { musicIndex = 0; renderMusicEncounter(); });
  choicesContainer.append(play, photos);
  started = true;
  if (bootTimer) { window.clearTimeout(bootTimer); bootTimer = null; }
  if (shouldFocus) focusStoryStart(title);
}

function renderMusicEncounter() {
  setStoryView("encounter");
  const encounter = musicEncounters[musicIndex];
  storyContainer.innerHTML = "";
  choicesContainer.innerHTML = "";
  errorContainer.hidden = true;

  const wrap = document.createElement("section");
  wrap.className = "video-encounter";
  wrap.setAttribute("aria-labelledby", "video-encounter-title");

  const kicker = document.createElement("p");
  kicker.className = "music-kicker";
  kicker.textContent = "YELLOW DOOR · VISUAL ENCOUNTER " + (musicIndex + 1) + " OF " + musicEncounters.length;

  const heading = document.createElement("h2");
  heading.id = "video-encounter-title";
  heading.textContent = encounter.title;

  const note = document.createElement("p");
  note.className = "encounter-note";
  note.textContent = encounter.prompt;


  const photo = document.createElement("img");
  photo.className = "encounter-photo";
  photo.src = "images/" + encodeURIComponent(encounter.photo);
  photo.alt = encounter.alt;
  photo.loading = "lazy";
  addPhotoFallback(photo);

  const source = document.createElement("p");
  source.className = "encounter-source";
  source.textContent = "Photo: Ren’s Instagram, ‘Oh we do like to be beside the sea side.’ Post credits: @jakewiiliams, @spaaaacey, @chloeimbach.";

  wrap.appendChild(kicker);
  wrap.appendChild(heading);
  wrap.appendChild(note);
  wrap.appendChild(photo);
  wrap.appendChild(source);
  addMusicLinks(wrap);
  const watch = document.createElement("a");
  watch.href = "https://www.youtube.com/watch?v=" + encounter.id;
  watch.target = "_blank";
  watch.rel = "noopener noreferrer";
  watch.textContent = "Open this video on YouTube ↗";
  wrap.appendChild(watch);
  storyContainer.appendChild(wrap);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "choice";
  button.textContent = musicIndex === musicEncounters.length - 1
    ? "Leave the screen and enter the corridor"
    : "Next photograph (" + (musicIndex + 2) + " of " + musicEncounters.length + ")";
  button.addEventListener("click", function () {
    musicIndex += 1;
    if (musicIndex < musicEncounters.length) {
      renderMusicEncounter();
    } else {
      startInkStory();
    }
  });
  choicesContainer.appendChild(button);
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "choice";
  skip.textContent = "Skip the visuals and enter the Ink story";
  skip.addEventListener("click", startInkStory);
  choicesContainer.appendChild(skip);
  started = true;
  if (bootTimer) {
    window.clearTimeout(bootTimer);
    bootTimer = null;
  }
  focusStoryStart(heading);
}

// Public product/variant references checked against each official store on 2026-10-19.
// Cart permalinks need no Admin credentials. Each store owns its cart and checkout.
const artistProducts = [
  {artist: "Ren", title: "Sick Sick Soul — Vinyl", domain: "renmakesmerch.com",
    handle: "sick-sick-soul-vinyl-pre-order", variant: "56183455875445"},
  {artist: "The Skinner Brothers", title: "Sick Sick Soul — CD", domain: "theskinnerbrothers.com",
    handle: "sick-sick-soul-cd", variant: "49887103320341"}
];

function createArtistProducts() {
  const grid = document.createElement("div");
  grid.className = "artist-products";
  artistProducts.forEach(function (product) {
    const card = document.createElement("article");
    card.className = "artist-product";
    const owner = document.createElement("p");
    owner.className = "music-kicker";
    owner.textContent = product.artist + " · official store";
    const title = document.createElement("h4");
    title.textContent = product.title;
    const note = document.createElement("p");
    note.textContent = "Price, availability, delivery and returns are confirmed by the seller in their store.";
    const view = document.createElement("a");
    view.href = "https://" + product.domain + "/products/" + product.handle;
    view.textContent = "View product details ↗";
    view.target = "_blank";
    view.rel = "noopener noreferrer";
    const cart = document.createElement("a");
    cart.className = "product-cart-link";
    cart.href = "https://" + product.domain + "/cart/" + product.variant + ":1?storefront=true";
    cart.textContent = "Add 1 to " + product.artist + "’s store cart ↗";
    cart.target = "_blank";
    cart.rel = "noopener noreferrer";
    const destination = document.createElement("p");
    destination.className = "music-meta";
    destination.textContent = "Opens " + product.domain + " in a new tab. Separate store checkout; no payment is taken here. If the cart link is unavailable, use product details above.";
    card.append(owner, title, note, view, cart, destination);
    grid.appendChild(card);
  });
  return grid;
}

// A preview outside Ink leaves the current passage and choices untouched.
const productPreview = document.getElementById("product-preview");
const previewButton = document.getElementById("preview-products");
if (productPreview && previewButton) {
  document.getElementById("preview-product-cards").appendChild(createArtistProducts());
  previewButton.addEventListener("click", function () { productPreview.showModal(); });
  document.getElementById("close-product-preview").addEventListener("click", function () { productPreview.close(); });
  productPreview.addEventListener("close", function () { previewButton.focus(); });
}

function renderPromo() {
  setStoryView("promo");
  storyContainer.innerHTML = "";
  choicesContainer.innerHTML = "";
  errorContainer.hidden = true;
  const section = document.createElement("section");
  section.className = "video-encounter";
  const title = document.createElement("h2");
  title.textContent = "Beyond the Yellow Door · optional listening";
  const note = document.createElement("p");
  note.textContent = "Your story is complete. The music below is a separate listening invitation, not an explanation of the choices you made. No purchase or signup is required.";
  const photo = document.createElement("img");
  photo.className = "encounter-photo";
  photo.src = "images/" + encodeURIComponent("1790436993111_instaPV(1).jpg");
  photo.alt = "Sepia-toned image of a figure with a skull-like face and a jacket standing in a doorway beneath a speech bubble.";
  addPhotoFallback(photo);
  const credit = document.createElement("p");
  credit.className = "encounter-source";
  credit.textContent = "Photo: Ren’s Instagram, ‘Oh we do like to be beside the sea side.’ Post credits: @jakewiiliams, @spaaaacey, @chloeimbach.";
  const frame = document.createElement("div");
  frame.className = "video-frame";
  const video = document.createElement("iframe");
  video.title = "So The Story Goes... on YouTube";
  video.src = "https://www.youtube-nocookie.com/embed/u1qtyMPokZM?rel=0";
  video.loading = "lazy";
  video.allow = "encrypted-media; picture-in-picture; web-share";
  video.allowFullscreen = true;
  frame.appendChild(video);
  section.appendChild(title);
  section.appendChild(note);
  section.appendChild(photo);
  section.appendChild(credit);
  section.appendChild(frame);
  addMusicLinks(section);
  const direct = document.createElement("p");
  const watch = document.createElement("a");
  watch.href = "https://www.youtube.com/watch?v=u1qtyMPokZM";
  watch.target = "_blank";
  watch.rel = "noopener noreferrer";
  watch.textContent = "If the video cannot play here, open it on YouTube ↗";
  direct.appendChild(watch);
  section.appendChild(direct);
  const support = document.createElement("section");
  const supportTitle = document.createElement("h3");
  supportTitle.textContent = "Take the music with you";
  const supportNote = document.createElement("p");
  supportNote.textContent = "Explore Sick Sick Soul (Vol. 1) in the artists’ official stores.";
  support.appendChild(supportTitle);
  support.appendChild(supportNote);
  support.appendChild(createArtistProducts());
  const guide = document.createElement("a");
  guide.href = "ARTIST-STARTER.html";
  guide.textContent = "For artists: start your own pilot and prepare your lyrics";
  support.appendChild(guide);
  section.appendChild(support);
  storyContainer.appendChild(section);
  focusStoryStart(title);
}

function continueStory(shouldScroll) {
  const previousCount = storyContainer.children.length;
  choicesContainer.innerHTML = "";

  let linesAdded = 0;

  while (story.canContinue) {
    const text = story.Continue();
    appendSceneArt(story.currentTags);
    if (text && text.trim()) {
      const p = document.createElement("p");
      p.className = "story-line";
      p.textContent = text;
      storyContainer.appendChild(p);
      linesAdded += 1;
    }
  }

  const available = story.currentChoices;
  const isStepAside = choice => /^(Ignore it|Leave the conversation|Continue alone|Keep walking|Turn back)/i.test(choice.text);
  const asideChoices = available.filter(isStepAside);
  const primary = available.filter(choice => !isStepAside(choice)).slice(0, 3);
  const remaining = available.filter(choice => !primary.includes(choice) && !asideChoices.includes(choice));
  const aside = document.createElement("div");
  aside.className = "step-aside-choices";
  aside.setAttribute("aria-label", "Step away or continue independently");
  let extra;
  if (remaining.length) {
    extra = document.createElement("details");
    extra.className = "secondary-choices";
    const summary = document.createElement("summary");
    summary.textContent = "Other choices (" + remaining.length + ")";
    extra.append(summary);
  }
  available.forEach(function (choice) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.textContent = choice.text;
    button.addEventListener("click", function () {
      choicesContainer.querySelectorAll("button").forEach(function (b) {
        b.disabled = true;
      });
      try {
        story.ChooseChoiceIndex(choice.index);
        continueStory(true);
      } catch (error) {
        fail("The story could not continue. " + (error && error.message ? error.message : String(error)));
        console.error(error);
      }
    });
    (primary.includes(choice) ? choicesContainer : asideChoices.includes(choice) ? aside : extra).appendChild(button);
  });
  if (extra) choicesContainer.appendChild(extra);
  if (asideChoices.length) choicesContainer.appendChild(aside);

  updateStats();

  const choiceCount = story.currentChoices.length;
  if (linesAdded === 0 && choiceCount === 0) {
    const p = document.createElement("p");
    p.className = "story-line";
    p.textContent = "The story has ended.";
    storyContainer.appendChild(p);
  }

  if (choiceCount === 0) {
    const promo = document.createElement("button");
    promo.type = "button";
    promo.className = "choice";
    promo.textContent = "Open optional music and video page";
    promo.addEventListener("click", renderPromo);
    choicesContainer.appendChild(promo);
    const restart = document.createElement("button");
    restart.type = "button"; restart.className = "choice";
    restart.textContent = "Return to the opening";
    restart.addEventListener("click", function () { renderOpening(true); });
    choicesContainer.appendChild(restart);
  }

  errorContainer.hidden = true;

  if (shouldScroll) {
    const target = storyContainer.children[previousCount] || choicesContainer.firstElementChild;
    if (target && previousCount > 0) target.classList.add("passage-start");
    focusStoryStart(target);
  }
}

function startInkStory() {
  setStoryView("story");
  seenSceneArt.clear();
  storyContainer.innerHTML = "";
  choicesContainer.innerHTML = "";
  errorContainer.hidden = false;
  errorContainer.textContent = "Opening the corridor…";

  fetch("../story/yellow-door-alpha.json?v=20261229-continuity", {cache: "no-store"})
    .then(function (response) {
      if (!response.ok) throw new Error("Compiled story returned HTTP " + response.status);
      return response.text();
    })
    .then(function (raw) {
      story = new window.inkjs.Story(raw.replace(/^\uFEFF/, ""));
      storyContainer.innerHTML = "";
      continueStory(false);
      started = true;
      errorContainer.hidden = true;
      focusStoryStart();
    })
    .catch(function (error) {
      fail("The corridor could not open. " + (error && error.message ? error.message : String(error)));
      console.error(error);
    });
}

function startYellowDoor() {
  if (!window.inkjs || typeof window.inkjs.Story !== "function") {
    fail("Runtime error: The local Ink runtime did not expose inkjs.Story.");
    return;
  }

  if (bootTimer) window.clearTimeout(bootTimer);
  started = false;
  bootTimer = window.setTimeout(function () {
    if (!started) fail("The Yellow Door is taking too long to start. Try Reload, or open this page with ?debug=1.");
  }, 8000);

  renderOpening();
}

window.startYellowDoor = startYellowDoor;

try {
  startYellowDoor();
} catch (error) {
  fail("The alpha could not start. " + (error && error.message ? error.message : String(error)));
  console.error(error);
}
