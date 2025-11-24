 const API_BASE = "/api";

  async function loadVideos() {
    const res = await fetch(`${API_BASE}/videos`);
    const videos = await res.json();

    const videoList = document.getElementById("videos");
    videoList.innerHTML = "";

    videos.forEach(video => {
      const div = document.createElement("div");
      div.className = "video-card";
      div.innerHTML = `
        <h3>${video.title}</h3>
        <video src="${video.url}" controls width="400"></video>
        
        <!-- ✅ Like + Share -->
        <p>👍 Likes: <span id="likes-${video._id}">${video.likes}</span></p>
        <button onclick="likeVideo('${video._id}')">Like</button>
        <button onclick="shareVideo('${video._id}')">Share</button>
        
        <div class="comments" id="comments-${video._id}">
          <h4>Comments</h4>
          <div class="comment-list"></div>
          <input type="text" placeholder="Your name" id="user-${video._id}"><br>
          <textarea placeholder="Write a comment..." id="text-${video._id}"></textarea><br>
          <button onclick="postComment('${video._id}')">Post Comment</button>
        </div>
      `;
      videoList.appendChild(div);

      loadComments(video._id);
    });
  }

  // ✅ Like function
  async function likeVideo(videoId) {
    const res = await fetch(`${API_BASE}/videos/${videoId}/like`, { method: "POST" });
    const data = await res.json();
    document.getElementById(`likes-${videoId}`).textContent = data.likes;
  }

  // ✅ Share function
  function shareVideo(videoId) {
    const shareUrl = `${window.location.origin}/?video=${videoId}`;
    navigator.clipboard.writeText(shareUrl);
    alert("📋 Video link copied: " + shareUrl);
  }

  loadVideos();