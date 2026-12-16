// @ts-nocheck


// ========================================
// MZANZI STREAM - MUSIC SYSTEM
// ========================================

const YOUTUBE_API_KEY = "AIzaSyAEWXC4ZHcAUwaZRSIrr2ZEif5U7nvZMnk";

// 1. MUSIC LIBRARY - shown when page first loads
const musicLibrary = [
  { title: "Amapiano Vibes", artist: "Mzansi Sounds", category: "Amapiano", videoId: "yT8AklSayPI" },
  { title: "Hip-hop Nation", artist: "Mzansi Sounds", category: "Hip-hop", videoId: "L-BAPX9NwaM" },
  { title: "Gospel Inspiration", artist: "Mzansi Sounds", category: "Gospel", videoId: "ChKwlAcR74w" },
  { title: "House Music Mix", artist: "Mzansi Sounds", category: "House", videoId: "VwCFEVb4Djc" },
];

// 2. WEBSITE ELEMENTS
const musicGrid = document.getElementById("musicGrid");
const searchInput = document.getElementById("searchInput");
const searchForm = document.getElementById("searchForm");
const resultsTitle = document.getElementById("resultsTitle");
const emptyMessage = document.getElementById("emptyMessage");
const youtubePlayer = document.getElementById("youtubePlayer");
const nowPlayingTitle = document.getElementById("nowPlayingTitle");
const playerStatus = document.getElementById("playerStatus");
const menuBtn = document.getElementById("menuBtn");
const navigation = document.getElementById("navigation");

// 3. DISPLAY MUSIC
function displayMusic(songs) {
  musicGrid.innerHTML = "";
  if (songs.length === 0) {
    emptyMessage.hidden = false;
    return;
  }
  emptyMessage.hidden = true;

  songs.forEach((song, index) => {
    const card = document.createElement("div");
    card.className = "music-card";

    const art = document.createElement("div");
    art.className = "music-art art-" + ["one", "two", "three"][index % 3];

    if (song.thumbnail) {
      art.style.backgroundImage = `url(${song.thumbnail})`;
      art.style.backgroundSize = "cover";
      art.style.backgroundPosition = "center";
      art.textContent = "";
    } else {
      art.textContent = "♫";
    }

    const title = document.createElement("h3");
    title.textContent = song.title;
    const artist = document.createElement("p");
    artist.textContent = song.artist;
    const label = document.createElement("span");
    label.className = "source-label";
    label.textContent = "YouTube Music";

    card.append(art, title, artist, label);
    card.addEventListener("click", () => playMusic(song));
    musicGrid.appendChild(card);
  });
}

// 4. YOUTUBE PLAYER
function playMusic(song) {
  if (!/^[a-zA-Z0-9_-]{11}$/.test(song.videoId)) {
    playerStatus.textContent = "This song needs a valid YouTube video ID.";
    return;
  }
  nowPlayingTitle.textContent = song.title;
  playerStatus.textContent = "Loading " + song.title + "...";
  youtubePlayer.innerHTML = "";

  const iframe = document.createElement("iframe");
  iframe.src = "https://www.youtube.com/embed/" + encodeURIComponent(song.videoId) + "?autoplay=1&playsinline=1";
  iframe.title = song.title + " - YouTube Player";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  youtubePlayer.appendChild(iframe);
  playerStatus.textContent = "Select play inside the YouTube player if playback doesn't start.";
}

// 5. SEARCH YOUTUBE - THE NEW PART
// Helper: Convert YouTube time like "PT4M32S" to seconds
function parseDuration(iso) {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  const h = parseInt(match[1] || 0);
  const m = parseInt(match[2] || 0);
  const s = parseInt(match[3] || 0);
  return h * 3600 + m * 60 + s;
}

searchForm.addEventListener("submit", async function(event) {
  event.preventDefault();
  const searchTerm = searchInput.value.trim();
  if (!searchTerm) return;

  resultsTitle.textContent = "Search Results for: " + searchTerm;
  playerStatus.textContent = "Searching songs...";
  musicGrid.innerHTML = "";
  emptyMessage.hidden = true;

  try {
    // Step 1: Search ONLY Music category, embeddable videos
    const searchRes = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&videoEmbeddable=true&videoSyndicated=true&maxResults=25&q=${encodeURIComponent(searchTerm)}&key=${YOUTUBE_API_KEY}`
    );
    const searchData = await searchRes.json();
    if (!searchData.items || searchData.items.length === 0) {
      emptyMessage.hidden = false;
      return;
    }

    const ids = searchData.items.map(i => i.id.videoId).join(",");

    // Step 2: Get real durations
    const detailsRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,snippet&id=${ids}&key=${YOUTUBE_API_KEY}`
    );
    const detailsData = await detailsRes.json();

    // Step 3: Filter 150 sec (2:30) to 540 sec (9:00)
    const youtubeSongs = detailsData.items
      .filter(v => {
        const seconds = parseDuration(v.contentDetails.duration);
        return seconds >= 150 && seconds <= 540;
      })
      .map(v => ({
        title: v.snippet.title,
        artist: v.snippet.channelTitle,
        category: "Music",
        videoId: v.id,
        thumbnail: v.snippet.thumbnails.medium.url
      }));

    if (youtubeSongs.length === 0) {
      emptyMessage.hidden = false;
      playerStatus.textContent = "No songs found between 2:30 and 9:00.";
      return;
    }

    displayMusic(youtubeSongs);
    playerStatus.textContent = "Select a song below to start listening.";
  } catch (e) {
    playerStatus.textContent = "Could not search. Check API key.";
  }
});

// 6. CATEGORIES - still uses your 4 songs for now
const categoryButtons = document.querySelectorAll(".category");
categoryButtons.forEach(button => {
  button.addEventListener("click", function() {
    const category = button.dataset.category;
    if (!category) return;
    const filteredMusic = musicLibrary.filter(song => song.category === category);
    resultsTitle.textContent = category + " Music";
    displayMusic(filteredMusic);
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
  });
});

// 7. MENU
if (menuBtn && navigation) {
  menuBtn.addEventListener("click", function() {
    navigation.classList.toggle("show");
  });
}

// 8. INITIAL LOAD
displayMusic(musicLibrary);
console.log("Mzanzi Stream loaded!");
