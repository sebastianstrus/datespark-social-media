const grid = document.getElementById('item-grid');
const template = document.getElementById('item-template');
const dialog = document.getElementById('preview-dialog');
const video = document.getElementById('preview-video');
const dialogTitle = document.getElementById('preview-title');
const selector = document.getElementById('category');
const search = document.getElementById('search');
const count = document.getElementById('library-count');
const more = document.getElementById('more');
const pageSize = 24;
let visibleItems = [];
let shown = 0;

const items = categories.flatMap(category => {
  const option = new Option(category.title, category.slug);
  selector.add(option);
  return category.items.map(([id, question]) => ({
    id, question, category: category.slug, categoryTitle: category.title
  }));
});

const poster = items.find(item => item.id.startsWith('0472-')) ||
  items.find(item => item.category === 'deep-thoughts');
document.getElementById('hero-art').src = `posts/${poster.id}.jpg`;

function normalize(text) {
  return text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
}

function mediaCard(item) {
  const card = template.content.cloneNode(true);
  const postURL = `posts/${item.id}.jpg`;
  const reelURL = `reels/${item.id}.mp4`;
  card.querySelector('img').src = postURL;
  card.querySelector('.category-name').textContent = item.categoryTitle;
  card.querySelector('h3').textContent = item.question;
  const post = card.querySelector('.post-link');
  post.href = postURL;
  post.setAttribute('aria-label', `Download JPG: ${item.question}`);
  const reel = card.querySelector('.reel-link');
  reel.href = reelURL;
  reel.setAttribute('aria-label', `Download MP4: ${item.question}`);
  const preview = card.querySelector('.preview');
  preview.setAttribute('aria-label', `Preview Reel: ${item.question}`);
  preview.addEventListener('click', () => {
    dialogTitle.textContent = item.question;
    video.poster = postURL;
    video.src = reelURL;
    dialog.showModal();
  });
  return card;
}

function appendPage() {
  const next = visibleItems.slice(shown, shown + pageSize);
  const cards = document.createDocumentFragment();
  for (const item of next) cards.append(mediaCard(item));
  grid.append(cards);
  shown += next.length;
  more.hidden = shown >= visibleItems.length;
}

function refresh() {
  const query = normalize(search.value);
  const category = selector.value;
  visibleItems = items.filter(item => (!category || item.category === category) &&
    (!query || normalize(`${item.question} ${item.id}`).includes(query)));
  const label = visibleItems.length === 1 ? 'post and Reel pair' : 'post and Reel pairs';
  count.textContent = visibleItems.length
    ? `${visibleItems.length.toLocaleString('en')} ${label}` : 'No questions match your search.';
  grid.replaceChildren();
  shown = 0;
  appendPage();
}

selector.addEventListener('change', refresh);
search.addEventListener('input', refresh);
more.addEventListener('click', appendPage);
dialog.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.load();
});
refresh();
