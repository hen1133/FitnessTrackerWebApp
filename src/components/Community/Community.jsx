// src/pages/Community.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostImage, setNewPostImage] = useState("");

  // Axios instance with token
  const api = axios.create({
    baseURL: "http://localhost:8080/api",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  // Fetch posts
 // Fetch posts
const fetchPosts = async () => {
  try {
    const res = await api.get("/posts");
    // If backend returns Page object
    if (Array.isArray(res.data)) {
      setPosts(res.data);
    } else if (Array.isArray(res.data.content)) {
      setPosts(res.data.content);
    } else {
      setPosts([]); // fallback
    }
  } catch (err) {
    console.error("Failed to fetch posts", err);
    setPosts([]);
  }
};


  useEffect(() => {
    fetchPosts();
  }, []);

  // Create post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      await api.post("/posts", {
        content: newPostContent,
        imageUrl: newPostImage,
      });
      setNewPostContent("");
      setNewPostImage("");
      fetchPosts();
    } catch (err) {
      console.error("Failed to create post", err);
    }
  };

  // Delete post
  const handleDeletePost = async (postId) => {
    try {
      await api.delete(`/posts/${postId}`);
      fetchPosts();
    } catch (err) {
      console.error("Failed to delete post", err);
    }
  };

  // Like
  const handleLikePost = async (postId) => {
    try {
      await api.post(`/posts/${postId}/likes`);
      fetchPosts();
    } catch (err) {
      console.error("Failed to like post", err);
    }
  };

  // Unlike
  const handleUnlikePost = async (postId) => {
    try {
      await api.delete(`/posts/${postId}/likes`);
      fetchPosts();
    } catch (err) {
      console.error("Failed to unlike post", err);
    }
  };

  // Add Comment
  const handleAddComment = async (postId, content) => {
    try {
      await api.post(`/posts/${postId}/comments`, { content });
      fetchPosts();
    } catch (err) {
      console.error("Failed to add comment", err);
    }
  };

  // Delete Comment
  const handleDeleteComment = async (postId, commentId) => {
    try {
      await api.delete(`/posts/${postId}/comments/${commentId}`);
      fetchPosts();
    } catch (err) {
      console.error("Failed to delete comment", err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Create Post Form */}
      <form
        onSubmit={handleCreatePost}
        className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-6"
      >
        <textarea
          value={newPostContent}
          onChange={(e) => setNewPostContent(e.target.value)}
          placeholder="What's on your mind?"
          className="w-full p-2 border rounded dark:bg-gray-900"
          required
        />
        <input
          type="text"
          value={newPostImage}
          onChange={(e) => setNewPostImage(e.target.value)}
          placeholder="Image URL (optional)"
          className="w-full p-2 border rounded mt-2 dark:bg-gray-900"
        />
        <button
          type="submit"
          className="mt-3 px-4 py-2 bg-blue-500 text-white rounded"
        >
          Post
        </button>
      </form>

      {/* Posts List */}
      {posts.map((p) => (
        <div
          key={p.postId}
          className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4 mb-6"
        >
          <h2 className="text-sm text-gray-500">User: {p.userId}</h2>
          <p className="mt-2">{p.content}</p>
          {p.imageUrl && (
            <img
              src={p.imageUrl}
              alt="post"
              className="mt-3 rounded-lg max-h-60 object-cover"
            />
          )}

          <div className="flex gap-3 mt-3">
            <button
              onClick={() => handleLikePost(p.postId)}
              className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              👍 Like ({p.likeCount})
            </button>
            <button
              onClick={() => handleUnlikePost(p.postId)}
              className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              👎 Unlike ({p.likeCount})
            </button>
            <button
              onClick={() => handleDeletePost(p.postId)}
              className="px-3 py-1 rounded border border-red-500 text-red-500 hover:bg-red-100 dark:hover:bg-red-800"
            >
              🗑 Delete
            </button>
          </div>

          {/* Comments Section */}
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Comments ({p.commentCount})</h3>
            {/* Only form, since we don’t have full comment list */}
            <form
              className="flex gap-2 mt-3"
              onSubmit={(e) => {
                e.preventDefault();
                const input = e.target.elements.comment;
                handleAddComment(p.postId, input.value);
                input.value = "";
              }}
            >
              <input
                type="text"
                name="comment"
                placeholder="Add a comment..."
                className="flex-1 px-2 py-1 border rounded dark:bg-gray-900"
              />
              <button
                type="submit"
                className="px-3 py-1 bg-blue-500 text-white rounded"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
