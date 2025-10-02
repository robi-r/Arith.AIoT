import React, { useState, useEffect, useRef } from 'react';
import './Community.css';

const Community = () => {
  // Constants
  const USERS = [
    { name: "Arif Rahman", handle: "@arif", avatar: "AR" },
    { name: "Shila Akter", handle: "@shila", avatar: "SA" },
    { name: "Tamim", handle: "@tamim", avatar: "TM" },
    { name: "Baker", handle: "@baker", avatar: "BK" },
    { name: "Ananya", handle: "@ananya", avatar: "AN" },
    { name: "E. H. Dissan", handle: "@ehdissan", avatar: "EH" },
    { name: "Tanjina", handle: "@tanjina", avatar: "TA" },
    { name: "Rahim", handle: "@rahim", avatar: "RH" },
    { name: "Fatima", handle: "@fatima", avatar: "FT" }
  ];

  const INITIAL_POSTS = [
    {
      id: 0,
      user: "E. H. Dissan",
      avatar: "EH",
      location: "Gulshan",
      content: "Heavy pollution near Dhanmondi intersection during rush hour. Visibility was very poor and many people were coughing.",
      time: "3 hours ago",
      likes: 12,
      comments: 5,
      liked: false
    },
    {
      id: 1,
      user: "Tanjina",
      avatar: "TA",
      location: "Dhanmondi",
      content: "Time to fine the smoke emitters! Police must act strictly against vehicles without proper emission control.",
      time: "1 day ago",
      likes: 8,
      comments: 3,
      liked: false
    }
  ];

  const INITIAL_COMMENTS = [
    { user: "Arif Rahman", avatar: "AR", content: "I've noticed the same issue in my area. It's getting worse every day.", time: "2 hours ago" },
    { user: "Shila Akter", avatar: "SA", content: "We should organize a community meeting to address this.", time: "1 hour ago" }
  ];

  const INITIAL_REPORTS = [
    { location: "Farmgate", description: "Heavy traffic smoke", time: "2h ago" },
    { location: "Gulshan", description: "Dust from road works", time: "5h ago" },
    { location: "Motijheel", description: "Waste burning spotted", time: "1d ago" }
  ];

  // State
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [newComment, setNewComment] = useState('');
  const [newPost, setNewPost] = useState({ title: '', location: '', content: '', image: null });
  const [newReport, setNewReport] = useState({ location: '', pollutionType: '', file: null });

  // Refs
  const reportFileInputRef = useRef(null);
  const postImageInputRef = useRef(null);

  // Effects
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredUsers([]);
      return;
    }

    const filtered = USERS.filter(user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.handle.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const modal = document.getElementById('new-post-modal');
      if (modal && event.target === modal) {
        handleCloseModal();
      }
    };

    if (showModal) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showModal]);

  // Handlers
  const showToastMessage = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleLike = (postId) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          liked: !post.liked,
          likes: post.liked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
    showToastMessage('Post ' + (posts.find(p => p.id === postId).liked ? 'unliked' : 'liked'));
  };

  const handleCommentClick = () => {
    const commentsSection = document.getElementById('comments-section');
    const commentInput = document.getElementById('comment-input');
    
    commentsSection?.scrollIntoView({ behavior: 'smooth' });
    commentInput?.focus();
  };

  const handleShare = (postId) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    if (navigator.share) {
      navigator.share({
        title: 'Post by ' + post.user,
        text: post.content,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href).then(() => {
        showToastMessage('Post link copied to clipboard');
      });
    }
  };

  const handleAddComment = () => {
    if (newComment.trim() === '') {
      showToastMessage('Please enter a comment');
      return;
    }

    const comment = {
      user: "You",
      avatar: "ME",
      content: newComment,
      time: "Just now"
    };

    setComments([comment, ...comments]);
    setNewComment('');
    showToastMessage('Comment added successfully');
  };

  const handleOpenModal = () => setShowModal(true);
  const handleCloseModal = () => {
    setShowModal(false);
    setNewPost({ title: '', location: '', content: '', image: null });
  };

  const handleNewPost = (e) => {
    e.preventDefault();
    
    if (!newPost.content.trim() || !newPost.location.trim()) {
      showToastMessage('Please fill in all required fields');
      return;
    }
    
    const post = {
      id: posts.length,
      user: "You",
      avatar: "ME",
      location: newPost.location,
      content: newPost.content,
      time: "Just now",
      likes: 0,
      comments: 0,
      liked: false
    };

    setPosts([post, ...posts]);
    handleCloseModal();
    showToastMessage('Post published successfully');
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    
    if (!newReport.location.trim() || !newReport.pollutionType.trim()) {
      showToastMessage('Please fill in all required fields');
      return;
    }
    
    const report = {
      location: newReport.location,
      description: newReport.pollutionType,
      time: "Just now"
    };

    setReports([report, ...reports]);
    setNewReport({ location: '', pollutionType: '', file: null });
    showToastMessage('Report submitted successfully');
  };

  const handleInputChange = (setter) => (field, value) => {
    setter(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (setter, field) => (e) => {
    setter(prev => ({ ...prev, [field]: e.target.files[0] }));
  };

  const triggerFileInput = (ref) => () => ref.current?.click();

  // Render helpers
  const renderUserCard = (user, showPoints = false) => (
    <div className="user-card">
      <div className="avatar">{user.avatar}</div>
      <div className="user-info">
        <div className="user-name">{user.name}</div>
        <div className="user-handle">{user.handle}</div>
      </div>
      {showPoints && <div className="leader-points">{user.points}</div>}
    </div>
  );

  const renderPost = (post) => (
    <div key={post.id} className="post">
      <div className="avatar">{post.avatar}</div>
      <div className="post-body">
        <div className="post-header">
          <div>
            <span className="post-user">{post.user}</span>
            <span className="post-location">• {post.location}</span>
          </div>
          <div className="post-time">{post.time}</div>
        </div>
        <div className="post-content">{post.content}</div>
        <div className="post-footer">
          <div 
            className={`post-action like-btn ${post.liked ? 'liked' : ''}`}
            onClick={() => handleLike(post.id)}
          >
            <span>{post.liked ? '❤️' : '🤍'}</span> <span>{post.likes}</span>
          </div>
          <div className="post-action comment-btn" onClick={handleCommentClick}>
            <span>💬</span> <span>{post.comments}</span>
          </div>
          <div className="post-action share-btn" onClick={() => handleShare(post.id)}>
            <span>↗️</span> <span>Share</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderComment = (comment, index) => (
    <div key={index} className="comment">
      <div className="comment-avatar">{comment.avatar}</div>
      <div className="comment-body">
        <div className="comment-header">
          <span className="comment-user">{comment.user}</span>
          <span className="comment-time">{comment.time}</span>
        </div>
        <div className="comment-content">{comment.content}</div>
      </div>
    </div>
  );

  const renderReport = (report, index) => (
    <div key={index} className="report-item">
      <div>
        <div className="report-location">{report.location}</div>
        <div className="report-desc">{report.description}</div>
      </div>
      <div className="report-time">{report.time}</div>
    </div>
  );

  return (
    <main className="container">
      <div className="three-col">
        {/* Left Sidebar */}
        <aside className="sidebar">
          <div className="card">
            <div className="card-header">
              <h3>Quick Report</h3>
              <span>📢</span>
            </div>
            <form className="report-form" onSubmit={handleReportSubmit}>
              <div className="form-group">
                <label htmlFor="location">Location</label>
                <input 
                  type="text" 
                  id="location" 
                  placeholder="Enter location" 
                  required
                  value={newReport.location}
                  onChange={(e) => handleInputChange(setNewReport)('location', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="pollution-type">Pollution Type</label>
                <select 
                  id="pollution-type" 
                  required
                  value={newReport.pollutionType}
                  onChange={(e) => handleInputChange(setNewReport)('pollutionType', e.target.value)}
                >
                  <option value="">Select pollution type</option>
                  <option value="Vehicle Smoke">Vehicle Smoke</option>
                  <option value="Construction Dust">Construction Dust</option>
                  <option value="Burning Waste">Burning Waste</option>
                  <option value="Industrial Emission">Industrial Emission</option>
                </select>
              </div>
              <div className="form-group">
                <label>Upload Evidence (Optional)</label>
                <div className="file-upload">
                  <div className="file-upload-btn" onClick={triggerFileInput(reportFileInputRef)}>
                    <span>📁</span> Choose File
                  </div>
                  <input 
                    type="file" 
                    ref={reportFileInputRef}
                    onChange={handleFileChange(setNewReport, 'file')}
                    style={{ display: 'none' }}
                  />
                </div>
                <div className="file-name">
                  {newReport.file ? newReport.file.name : 'No file chosen'}
                </div>
              </div>
              <button className="btn btn-primary" type="submit">
                <span>📤</span> Submit Report
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Recent Reports</h3>
              <span>🕒</span>
            </div>
            <div id="recent-reports-container">
              {reports.map(renderReport)}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Find Users</h3>
              <span>🔍</span>
            </div>
            <div className="user-search">
              <span>🔍</span>
              <input 
                type="text" 
                id="user-search-input" 
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="search-results" id="search-results">
              {filteredUsers.length > 0 ? (
                filteredUsers.map(renderUserCard)
              ) : searchTerm ? (
                <div className="no-results">No users found</div>
              ) : (
                <div id="default-users">
                  {USERS.slice(0, 3).map(renderUserCard)}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section className="main-content">
          <div className="new-post-btn">
            <button className="btn btn-primary" onClick={handleOpenModal}>
              <span>➕</span> New Post
            </button>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Community Forum</h3>
              <span>👥</span>
            </div>
            <div id="posts-container">
              {posts.map(renderPost)}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Community Comments</h3>
              <span>💬</span>
            </div>
            <div className="comments-section" id="comments-section">
              <div id="comments-container">
                {comments.map(renderComment)}
              </div>
              <div className="comment-form">
                <input 
                  type="text" 
                  className="comment-input" 
                  id="comment-input"
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                />
                <button className="comment-submit" onClick={handleAddComment}>Post</button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Sidebar */}
        <aside className="sidebar">
          <div className="card">
            <div className="card-header">
              <h3>Community Leaders</h3>
              <span>🏆</span>
            </div>
            {renderUserCard({ name: "Baker", handle: "Active contributor", avatar: "BK", points: "320 pts" }, true)}
            {renderUserCard({ name: "Ananya", handle: "Environmental activist", avatar: "AN", points: "270 pts" }, true)}
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Upcoming Events</h3>
              <span>📅</span>
            </div>
            <div className="event-item">
              <div className="event-title">Webinar: Masks & Health</div>
              <div className="event-date">May 30, 2025 • Online</div>
            </div>
            <div className="event-item">
              <div className="event-title">Cleanup: Community drive</div>
              <div className="event-date">Jun 6, 2025 • Hatirjheel</div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Popular Tags</h3>
              <span>🏷️</span>
            </div>
            <div className="tags-container">
              <span className="btn btn-outline">#Mask</span>
              <span className="btn btn-outline">#Traffic</span>
              <span className="btn btn-outline">#Asthma</span>
              <span className="btn btn-outline">#Pollution</span>
              <span className="btn btn-outline">#CleanAir</span>
              <span className="btn btn-outline">#Environment</span>
            </div>
          </div>
        </aside>
      </div>

      {/* New Post Modal */}
      {showModal && (
        <div className="modal" id="new-post-modal" style={{ display: 'flex' }}>
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Create New Post</h3>
              <button className="close-modal" onClick={handleCloseModal}>×</button>
            </div>
            <form className="modal-form" onSubmit={handleNewPost}>
              <div className="form-group">
                <label htmlFor="post-title">Title</label>
                <input 
                  type="text" 
                  id="post-title" 
                  placeholder="Enter post title" 
                  value={newPost.title}
                  onChange={(e) => handleInputChange(setNewPost)('title', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="post-location">Location</label>
                <input 
                  type="text" 
                  id="post-location" 
                  placeholder="Where did this happen?" 
                  required
                  value={newPost.location}
                  onChange={(e) => handleInputChange(setNewPost)('location', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="post-content">Content</label>
                <textarea 
                  id="post-content" 
                  placeholder="What would you like to share with the community?" 
                  required
                  value={newPost.content}
                  onChange={(e) => handleInputChange(setNewPost)('content', e.target.value)}
                ></textarea>
              </div>
              <div className="form-group">
                <label>Add Image (Optional)</label>
                <div className="file-upload">
                  <div className="file-upload-btn" onClick={triggerFileInput(postImageInputRef)}>
                    <span>🖼️</span> Choose Image
                  </div>
                  <input 
                    type="file" 
                    accept="image/*"
                    ref={postImageInputRef}
                    onChange={handleFileChange(setNewPost, 'image')}
                    style={{ display: 'none' }}
                  />
                </div>
                <div className="file-name">
                  {newPost.image ? newPost.image.name : 'No image chosen'}
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">Publish Post</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="toast show" id="toast">
          <span>✅</span>
          <span id="toast-message">{toastMessage}</span>
        </div>
      )}
    </main>
  );
};

export default Community;