
import React, { useEffect, useRef, useState } from "react";
import "./App.css";

const songs = [
  {
    id: 1,
    title: "Anisuthide",
    artist: "Sonu Nigam",
    album: "Mungaru Male",
    cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800",
    audio: "/songs/anisuthide.mp3",
  },
  {
    id: 2,
    title: "Belageddu",
    artist: "Vijay Prakash",
    album: "Kirik Party",
    cover: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800",
    audio: "/songs/belageddu.mp3",
  },
  {
    id: 3,
    title: "Jotheyali Jothe Jotheyali",
    artist: "S. P. Balasubrahmanyam",
    album: "Geetha",
    cover: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=800",
    audio: "/songs/jotheyali.mp3",
  },
  {
    id: 4,
    title: "Ninnindale",
    artist: "Sonu Nigam",
    album: "Milana",
    cover: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800",
    audio: "/songs/ninnindale.mp3",
  },
  {
    id: 5,
    title: "Kaanada Kadalige",
    artist: "C. Ashwath",
    album: "Kannada Classics",
    cover: "https://images.unsplash.com/photo-1524650359799-842906ca1c06?w=800",
    audio: "/songs/kaanada-kadalige.mp3",
  },
  {
    id: 6,
    title: "Nooru Janmaku",
    artist: "Sonu Nigam",
    album: "Jothe Jotheyali",
    cover: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800",
    audio: "/songs/nooru-janmaku.mp3",
  },
  {
    id: 7,
    title: "My New Song",
    artist: "My Playlist",
    album: "Uploaded Track",
    cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800",
    audio: "/songs/WhatsApp Audio 2026-12-03 at 9.37.03 PM.mpeg",
  },
];

/* DOUBLY LINKED LIST */

class SongNode {
  constructor(song) {
    this.song = song;
    this.next = null;
    this.prev = null;
  }
}

class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.current = null;
  }

  append(song) {
    const node = new SongNode(song);

    if (!this.head) {
      this.head = node;
      this.tail = node;
      this.current = node;
      return;
    }

    node.prev = this.tail;
    this.tail.next = node;
    this.tail = node;
  }

  setCurrent(id) {
    let node = this.head;

    while (node) {
      if (node.song.id === id) {
        this.current = node;
        return node.song;
      }
      node = node.next;
    }

    return null;
  }

  nextSong() {
    if (!this.current) return null;
    if (!this.current.next) return null;

    this.current = this.current.next;
    return this.current.song;
  }

  previousSong() {
    if (!this.current) return null;
    if (!this.current.prev) return null;

    this.current = this.current.prev;
    return this.current.song;
  }

  getNodes() {
    const nodes = [];
    let node = this.head;

    while (node) {
      nodes.push({
        ...node.song,
        isCurrent: node === this.current,
      });
      node = node.next;
    }

    return nodes;
  }
}

const playlist = new DoublyLinkedList();
songs.forEach((song) => playlist.append(song));

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${remaining}`;
}

export default function App() {
  const audioRef = useRef(null);

  const [currentSong, setCurrentSong] = useState(songs[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [search, setSearch] = useState("");
  const [likedSongs, setLikedSongs] = useState([]);
  const [activePage, setActivePage] = useState("home");
  const [audioError, setAudioError] = useState("");

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const playSong = async (song) => {
    playlist.setCurrent(song.id);
    setCurrentSong(song);
    setIsPlaying(true);
    setAudioError("");
    setProgress(0);
    setCurrentTime(0);
    setDuration(0);

    const audio = audioRef.current;
    if (!audio) return;

    audio.src = song.audio;
    audio.volume = volume;
    audio.load();

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("Audio playback error:", error);
      setIsPlaying(false);
      setAudioError(
        `Unable to play "${song.title}". Check that the audio file exists in public/songs.`
      );
    }
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      if (!audio.src || audio.src !== new URL(currentSong.audio, window.location.href).href) {
        audio.src = currentSong.audio;
        audio.load();
      }

      await audio.play();
      setIsPlaying(true);
      setAudioError("");
    } catch (error) {
      console.error("Playback error:", error);
      setIsPlaying(false);
      setAudioError("Audio could not be played. Please check the song file.");
    }
  };

  const changeSong = async (song) => {
    if (!song) {
      setIsPlaying(false);
      return;
    }
    await playSong(song);
  };

  const nextSong = () => {
    const next = playlist.nextSong();
    if (next) changeSong(next);
  };

  const previousSong = () => {
    const previous = playlist.previousSong();
    if (previous) changeSong(previous);
  };

  const handleSongEnded = () => {
    const next = playlist.nextSong();
    if (next) {
      changeSong(next);
    } else {
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;

    setCurrentTime(audio.currentTime);

    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      setProgress((audio.currentTime / audio.duration) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration)) {
      setDuration(audio.duration);
    }
  };

  const handleSeek = (event) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;

    const value = Number(event.target.value);
    const newTime = (value / 100) * audio.duration;

    audio.currentTime = newTime;
    setProgress(value);
    setCurrentTime(newTime);
  };

  const toggleLike = (songId) => {
    setLikedSongs((previous) =>
      previous.includes(songId)
        ? previous.filter((id) => id !== songId)
        : [...previous, songId]
    );
  };

  const filteredSongs = songs.filter((song) => {
    const query = search.toLowerCase();

    return (
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query) ||
      song.album.toLowerCase().includes(query)
    );
  });

  const linkedListNodes = playlist.getNodes();

  const renderSongCard = (song) => (
    <article className="song-card" key={song.id}>
      <div className="cover-wrapper">
        <img src={song.cover} alt={song.title} />
        <button
          className="card-play"
          onClick={() => playSong(song)}
          aria-label={`Play ${song.title}`}
        >
          ▶
        </button>
      </div>

      <div className="song-info">
        <div>
          <h4>{song.title}</h4>
          <p>{song.artist}</p>
        </div>

        <button
          className={likedSongs.includes(song.id) ? "liked" : ""}
          onClick={() => toggleLike(song.id)}
          aria-label="Like song"
        >
          {likedSongs.includes(song.id) ? "♥" : "♡"}
        </button>
      </div>
    </article>
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">R</div>
          <div>
            <h1>RAAGA</h1>
            <span>Kannada Music</span>
          </div>
        </div>

        <nav>
          <button
            className={activePage === "home" ? "active" : ""}
            onClick={() => setActivePage("home")}
          >
            <span>⌂</span> Home
          </button>

          <button
            className={activePage === "playlist" ? "active" : ""}
            onClick={() => setActivePage("playlist")}
          >
            <span>♫</span> Playlist
          </button>

          <button
            className={activePage === "liked" ? "active" : ""}
            onClick={() => setActivePage("liked")}
          >
            <span>♡</span> Liked Songs
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="linked-badge">
            <div className="pulse" />
            <div>
              <strong>Linked List</strong>
              <small>Navigation Engine</small>
            </div>
          </div>
          <p className="copyright">RAAGA © 2026</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search songs, artists or albums..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="profile">
            <div className="avatar">G</div>
            <div>
              <strong>Music Lover</strong>
              <small>Premium Listener</small>
            </div>
          </div>
        </header>

        {audioError && (
          <div className="audio-error">
            {audioError}
            <button onClick={() => setAudioError("")}>✕</button>
          </div>
        )}

        {activePage === "home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="eyebrow">✦ YOUR SOUNDTRACK</span>
                <h2>
                  Feel the
                  <br />
                  <span>Kannada Vibe.</span>
                </h2>
                <p>
                  Discover melodies, classics and modern Kannada sounds —
                  all connected through a smart playlist.
                </p>
                <button
                  className="hero-button"
                  onClick={() => playSong(songs[0])}
                >
                  ▶ Start Listening
                </button>
              </div>

              <div className="hero-art">
                <div className="vinyl">
                  <div className="vinyl-center" />
                </div>

                <div className="floating-card">
                  <span>NOW PLAYING</span>
                  <strong>{currentSong.title}</strong>
                  <small>{currentSong.artist}</small>
                </div>
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="section-label">DISCOVER</span>
                  <h3>Quick Picks</h3>
                </div>
                <button onClick={() => setActivePage("playlist")}>
                  View all →
                </button>
              </div>

              <div className="song-grid">
                {filteredSongs.slice(0, 6).map(renderSongCard)}
              </div>

              {filteredSongs.length === 0 && (
                <p className="empty-search">No songs found. Try another search.</p>
              )}
            </section>

            <section className="linked-section">
              <div className="section-heading">
                <div>
                  <span className="section-label">DSA VISUALIZATION</span>
                  <h3>Playlist Linked List</h3>
                </div>
                <span className="structure-label">DOUBLY LINKED LIST</span>
              </div>

              <div className="linked-list">
                {linkedListNodes.map((song, index) => (
                  <React.Fragment key={song.id}>
                    <div
                      className={
                        song.isCurrent
                          ? "list-node current-node"
                          : "list-node"
                      }
                      onClick={() => playSong(song)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") playSong(song);
                      }}
                    >
                      <div className="node-image">
                        <img src={song.cover} alt={song.title} />
                      </div>

                      <div className="node-info">
                        <strong>{song.title}</strong>
                        <span>{song.artist}</span>
                      </div>

                      {song.isCurrent && (
                        <div className="playing-bars">
                          <i />
                          <i />
                          <i />
                        </div>
                      )}
                    </div>

                    {index < linkedListNodes.length - 1 && (
                      <div className="arrow">⇄</div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="linked-explanation">
                <div>
                  <strong>PREV</strong>
                  <span>← Previous Node</span>
                </div>
                <div className="current-pointer">
                  <strong>CURRENT</strong>
                  <span>Current Song Pointer</span>
                </div>
                <div>
                  <strong>NEXT</strong>
                  <span>Next Node →</span>
                </div>
              </div>
            </section>
          </>
        )}

        {activePage === "playlist" && (
          <section className="page-section">
            <div className="page-title">
              <span className="section-label">YOUR COLLECTION</span>
              <h2>My Playlist</h2>
              <p>Every song is connected using a doubly linked list.</p>
            </div>

            <div className="playlist-table">
              {filteredSongs.map((song, index) => (
                <div
                  className={
                    currentSong.id === song.id
                      ? "playlist-row selected"
                      : "playlist-row"
                  }
                  key={song.id}
                >
                  <span className="track-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <img src={song.cover} alt={song.title} />

                  <div className="track-details">
                    <strong>{song.title}</strong>
                    <span>{song.artist}</span>
                  </div>

                  <span className="album">{song.album}</span>

                  <button
                    className={likedSongs.includes(song.id) ? "liked" : ""}
                    onClick={() => toggleLike(song.id)}
                  >
                    {likedSongs.includes(song.id) ? "♥" : "♡"}
                  </button>

                  <button
                    className="row-play"
                    onClick={() => playSong(song)}
                  >
                    ▶
                  </button>
                </div>
              ))}

              {filteredSongs.length === 0 && (
                <p className="empty-search">No songs found.</p>
              )}
            </div>
          </section>
        )}

        {activePage === "liked" && (
          <section className="page-section">
            <div className="page-title">
              <span className="section-label">YOUR FAVORITES</span>
              <h2>Liked Songs</h2>
              <p>Songs you marked as favorites.</p>
            </div>

            {likedSongs.length === 0 ? (
              <div className="empty-state">
                <div>♡</div>
                <h3>No liked songs yet</h3>
                <p>Tap the heart icon on any song to add it here.</p>
              </div>
            ) : (
              <div className="song-grid">
                {songs
                  .filter((song) => likedSongs.includes(song.id))
                  .map(renderSongCard)}
              </div>
            )}
          </section>
        )}
      </main>

      <div className="player">
        <audio
          ref={audioRef}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleSongEnded}
          onError={() => {
            setIsPlaying(false);
            setAudioError("This audio file could not be loaded. Check its filename and location.");
          }}
          preload="metadata"
        />

        <div className="player-song">
          <img src={currentSong.cover} alt={currentSong.title} />
          <div>
            <strong>{currentSong.title}</strong>
            <span>{currentSong.artist}</span>
          </div>
          <button
            className={likedSongs.includes(currentSong.id) ? "liked" : ""}
            onClick={() => toggleLike(currentSong.id)}
          >
            {likedSongs.includes(currentSong.id) ? "♥" : "♡"}
          </button>
        </div>

        <div className="player-controls">
          <div className="control-buttons">
            <button onClick={previousSong} title="Previous Song">
              ⏮
            </button>
            <button
              className="main-play"
              onClick={togglePlay}
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? "❚❚" : "▶"}
            </button>
            <button onClick={nextSong} title="Next Song">
              ⏭
            </button>
          </div>

          <div className="progress-area">
            <span>{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={handleSeek}
              aria-label="Song progress"
            />
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="volume">
          <span>{volume === 0 ? "🔇" : "🔊"}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Volume"
          />
        </div>
      </div>
    </div>
  );
}
