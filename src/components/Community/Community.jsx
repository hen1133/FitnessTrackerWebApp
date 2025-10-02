import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";
import { FiMessageSquare } from "react-icons/fi";

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostImage, setNewPostImage] = useState("");
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [comments, setComments] = useState({});
  const [showComments, setShowComments] = useState({});
  const [animateLikes, setAnimateLikes] = useState({});
  const [animateComments, setAnimateComments] = useState({});
  

  const api = axios.create({
    baseURL: "http://localhost:8080/api",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await api.get("/posts");
      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.content)
        ? res.data.content
        : res.data
        ? [res.data]
        : [];
      setPosts(data);
    } catch {
      setPosts([]);
    }
  };

  const fetchComments = async (postId) => {
    try {
      const res = await api.get(`/posts/${postId}/comments`);
      const commentsData = Array.isArray(res.data?.comments) ? res.data.comments : [];
      setComments((prev) => ({ ...prev, [postId]: commentsData }));
    } catch {
      setComments((prev) => ({ ...prev, [postId]: [] }));
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      await api.post("/posts", { content: newPostContent, imageUrl: newPostImage });
      setNewPostContent("");
      setNewPostImage("");
      fetchPosts();
      toast.success("Post created successfully!");
    } catch {
      toast.error("Failed to create post");
    }
  };

  // ---- Post deletion with confirmation ----
  const handleDeletePost = (postId) => {
    toast.info(
      <div>
        <p className="mb-2">Are you sure you want to delete this post?</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await api.delete(`/posts/${postId}`);
                toast.dismiss();
                toast.success("Post deleted!");
                fetchPosts();
              } catch {
                toast.dismiss();
                toast.error("Failed to delete post");
              }
            }}
          >
            Yes, delete
          </button>
          <button
            className="px-3 py-1 bg-gray-300 rounded"
            onClick={() => toast.dismiss()}
          >
            Cancel
          </button>
        </div>
      </div>,
      { autoClose: false }
    );
  };

  const handleToggleLike = async (postId) => {
    const alreadyLiked = likedPosts.has(postId);
    try {
      if (alreadyLiked) {
        await api.delete(`/posts/${postId}/likes`);
        setLikedPosts((prev) => {
          const newSet = new Set(prev);
          newSet.delete(postId);
          return newSet;
        });
      } else {
        await api.post(`/posts/${postId}/likes`);
        setLikedPosts((prev) => new Set(prev).add(postId));
      }

      setAnimateLikes((prev) => ({ ...prev, [postId]: true }));
      setTimeout(() => setAnimateLikes((prev) => ({ ...prev, [postId]: false })), 300);
      fetchPosts();
    } catch {
      toast.error("Failed to toggle like");
    }
  };

  const toggleComments = (postId) => {
    setShowComments((prev) => {
      const newState = { ...prev, [postId]: !prev[postId] };
      if (newState[postId] && !comments[postId]) fetchComments(postId);

      setAnimateComments((prev) => ({ ...prev, [postId]: true }));
      setTimeout(() => setAnimateComments((prev) => ({ ...prev, [postId]: false })), 300);
      return newState;
    });
  };

  const handleAddComment = async (postId, content) => {
    try {
      await api.post(`/posts/${postId}/comments`, { content });
      fetchComments(postId);
      toast.success("Comment added!");
    } catch {
      toast.error("Failed to add comment");
    }
  };

  // ---- Comment deletion with confirmation ----
  const handleDeleteComment = (commentId, postId) => {
    toast.info(
      <div>
        <p className="mb-2">Are you sure you want to delete this comment?</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await api.delete(`/posts/${postId}/comments/${commentId}`);
                setComments((prev) => ({
                  ...prev,
                  [postId]: prev[postId].filter((c) => c.commentId !== commentId),
                }));
                toast.dismiss();
                toast.success("Comment deleted!");
              } catch {
                toast.dismiss();
                toast.error("Failed to delete comment");
              }
            }}
          >
            Yes, delete
          </button>
          <button
            className="px-3 py-1 bg-gray-300 rounded"
            onClick={() => toast.dismiss()}
          >
            Cancel
          </button>
        </div>
      </div>,
      { autoClose: false }
    );
  };

  return (
    <div className="flex flex-col min-h-screen dark:text-white text-black relative">
      {/* Stories Section */}
      <div className="w-full overflow-x-auto py-4 shadow-sm">
        <div className="flex space-x-3 px-4">
          {[...Array(10)].map((_, idx) => (
            <motion.div
              key={idx}
              className="w-16 sm:w-20 h-24 sm:h-28 rounded-xl flex flex-col items-center justify-end p-2 cursor-pointer flex-shrink-0"
              whileHover={{ scale: 1.1 }}
            >
              <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-full overflow-hidden bg-skyBrand/40 flex items-center justify-center">
                <img
                  src={`https://i.pravatar.cc/150?u=${idx}`}
                  alt={`User ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[10px] sm:text-xs mt-1 text-center truncate">
                User {idx + 1}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col lg:flex-row flex-1 max-w-[1200px] mx-auto px-2 sm:px-4 gap-4 sm:gap-6 py-4 sm:py-6">
        {/* Posts */}
        <div className="flex-1 space-y-4 sm:space-y-6">
          {/* Post creation */}
          <motion.div className="card p-3 sm:p-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <form onSubmit={handleCreatePost} className="space-y-3">
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="What's on your mind?"
                className="input resize-none w-full"
                rows={3}
                required
              />
              <input
                type="text"
                value={newPostImage}
                onChange={(e) => setNewPostImage(e.target.value)}
                placeholder="Image URL (optional)"
                className="input w-full"
              />
              <button type="submit" className="btn w-full sm:w-auto">
                Post
              </button>
            </form>
          </motion.div>

          {/* Posts list */}
          <AnimatePresence>
            {posts.map((p) => (
              <motion.div
                key={p.postId}
                className="card space-y-3 p-3 sm:p-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                layout
              >
                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 sm:w-10 h-8 sm:h-10 rounded-full overflow-hidden">
                      <img
                        src={p.userAvatar || `https://i.pravatar.cc/150?u=${p.userId}`}
                        alt={p.userId}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="truncate">
                      <p className="font-semibold">{p.userId}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(p.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeletePost(p.postId)}
                    className="text-sm text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>

                {/* Content */}
                <p className="text-sm sm:text-base break-words">{p.content}</p>
                {p.imageUrl && (
                  <motion.img
                    src={p.imageUrl}
                    alt="post"
                    className="rounded-xl w-full max-h-60 sm:max-h-80 object-cover"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  />
                )}

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-sm mt-2">
                  <motion.button
                    onClick={() => handleToggleLike(p.postId)}
                    className="btn-outline flex-1 justify-center"
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {likedPosts.has(p.postId) ? "💙 Liked" : "👍 Like"} (
                    <motion.span
                      key={p.likeCount}
                      animate={animateLikes[p.postId] ? { scale: [1, 1.5, 1] } : { scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="inline-block"
                    >
                      {p.likeCount || 0}
                    </motion.span>
                    )
                  </motion.button>

                  <motion.button
                    onClick={() => toggleComments(p.postId)}
                    className="btn-outline flex-1 justify-center"
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {showComments[p.postId] ? "Hide Comments" : "Show Comments"} (
                    <motion.span
                      key={comments[p.postId]?.length ?? p.commentCount}
                      animate={animateComments[p.postId] ? { scale: [1, 1.5, 1] } : { scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="inline-block"
                    >
                      {comments[p.postId]?.length ?? p.commentCount ?? 0}
                    </motion.span>
                    )
                  </motion.button>
                </div>

                {/* Comments */}
                {showComments[p.postId] && (
                  <motion.div
                    className="space-y-2 mt-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {(comments[p.postId] || []).map((c) => (
                      <div
                        key={c.commentId}
                        className="flex flex-col sm:flex-row sm:items-center justify-between bg-gray-100 dark:bg-gray-800 p-2 rounded-xl gap-2"
                      >
                        {/* Avatar */}
                        <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                          <img
                            src={c.userAvatar || `https://i.pravatar.cc/150?u=${c.userId}`}
                            alt={c.userId}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{c.userId}</p>
                          <p className="text-sm break-words">{c.content}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(c.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteComment(c.commentId, p.postId)}
                          className="text-xs text-red-500 hover:underline sm:ml-2"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                    <form
                      className="flex flex-col sm:flex-row gap-2 mt-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const input = e.target.elements.comment;
                        if (input.value.trim()) {
                          handleAddComment(p.postId, input.value);
                          input.value = "";
                        }
                      }}
                    >
                      <input
                        type="text"
                        name="comment"
                        placeholder="Write a comment..."
                        className="input flex-1"
                      />
                      <button type="submit" className="btn w-full sm:w-auto">
                        Send
                      </button>
                    </form>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 flex-shrink-0 space-y-6 lg:sticky top-6 h-fit">
          <div className="card p-3 sm:p-4">
            <h2 className="font-bold text-lg mb-2">Trending Topics</h2>
            <div className="flex gap-2 sm:gap-3 flex-wrap">
              {["Fitness", "Yoga", "Running", "Nutrition"].map((topic) => (
                <span
                  key={topic}
                  className="px-2 sm:px-3 py-1 bg-skyBrand/20 rounded-full cursor-pointer hover:bg-skyBrand/30 transition truncate text-xs sm:text-sm"
                >
                  #{topic}
                </span>
              ))}
            </div>
          </div>

          <div className="card p-3 sm:p-4">
            <h2 className="font-bold text-lg mb-2">Friend Suggestions</h2>
            {[...Array(3)].map((_, idx) => (
              <motion.div
                key={idx}
                className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-800 transition cursor-pointer"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 sm:w-10 h-8 sm:h-10 rounded-full overflow-hidden">
                    <img
                      src={`https://i.pravatar.cc/150?u=friend${idx}`}
                      alt={`Friend ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="truncate text-sm sm:text-base">User {idx + 1}</p>
                </div>
                <button className="btn-outline px-2 sm:px-3 py-1 text-xs sm:text-sm">
                  Add Friend
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Message Icon */}
      <motion.button
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-12 h-12 sm:w-14 sm:h-14 bg-skyBrand rounded-full shadow-lg flex items-center justify-center text-white hover:bg-skyBrand/90 transition"
        whileHover={{ scale: 1.2 }}
        whileTap={{ scale: 0.9 }}
      >
        <FiMessageSquare size={20} className="sm:size-6" />
      </motion.button>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
}
